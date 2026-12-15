import { describe, expect, it } from 'vitest';
import { parseAndValidateIntakeJson } from '../src/lib/intakeSchema.ts';

describe('LLM plain-English intake schema validation', () => {
  it('accepts valid multi-workload structured JSON and preserves inferredFields', () => {
    const validJson = JSON.stringify({
      workloads: [
        {
          label: 'Support Chatbot',
          provider: 'openai',
          modelId: 'gpt-4o',
          requestsPerMonth: 40000,
          avgInputTokens: 2200,
          avgOutputTokens: 350,
          taskType: 'chat',
          qualityRequirement: 'good_enough',
          repeatedPrefixPct: 70,
          batchablePct: 0,
          inferredFields: ['avgInputTokens', 'avgOutputTokens', 'repeatedPrefixPct'],
          inferenceNote: 'Estimated token sizes and 70% prefix share for a long system prompt.',
        },
        {
          label: 'Nightly Ticket Tagger',
          provider: 'openai',
          modelId: 'gpt-4o',
          requestsPerMonth: 200000,
          avgInputTokens: 600,
          avgOutputTokens: 40,
          taskType: 'classification',
          qualityRequirement: 'cheapest',
          repeatedPrefixPct: 30,
          batchablePct: 100,
          inferredFields: ['avgInputTokens', 'avgOutputTokens', 'batchablePct'],
          inferenceNote: 'Nightly job assumed 100% batchable with short classification output.',
        },
      ],
    });

    const result = parseAndValidateIntakeJson(validJson);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.workloads).toHaveLength(2);
      expect(result.workloads[0]!.inferredFields).toContain('avgInputTokens');
      expect(result.workloads[1]!.batchablePct).toBe(100);
    }
  });

  it('resolves legacy model aliases and marks modelId as inferred', () => {
    const aliasJson = JSON.stringify({
      workloads: [
        {
          label: 'Legacy Claude Copilot',
          provider: 'anthropic',
          modelId: 'claude-3.5-sonnet',
          requestsPerMonth: 15000,
          avgInputTokens: 1800,
          avgOutputTokens: 400,
          taskType: 'code',
          qualityRequirement: 'frontier',
          repeatedPrefixPct: 40,
          batchablePct: 0,
          inferredFields: ['avgInputTokens'],
        },
      ],
    });

    const result = parseAndValidateIntakeJson(aliasJson);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.workloads[0]!.modelId).toBe('claude-sonnet-5.5');
      expect(result.workloads[0]!.inferredFields).toContain('modelId');
    }
  });

  it('rejects malformed non-JSON LLM output so the UI falls back to the manual form', () => {
    const brokenText = 'Sure! Here is your workload: { workloads: [ broken json';
    const result = parseAndValidateIntakeJson(brokenText);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('not valid JSON');
    }
  });

  it('rejects out-of-range numeric fields and invalid task enums against Zod schema', () => {
    const invalidRangeJson = JSON.stringify({
      workloads: [
        {
          label: 'Broken Line',
          provider: 'openai',
          modelId: 'gpt-4o',
          requestsPerMonth: -500,
          avgInputTokens: 1000,
          avgOutputTokens: 200,
          taskType: 'unknown_task',
          qualityRequirement: 'good_enough',
          repeatedPrefixPct: 140,
          batchablePct: 0,
          inferredFields: [],
        },
      ],
    });

    const result = parseAndValidateIntakeJson(invalidRangeJson);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('schema validation');
    }
  });
});
