import { describe, expect, it } from 'vitest';
import {
  calculateAuditSummary,
  calculateLineBreakdown,
  computeCachingSavings,
  computeRawMonthlyCost,
  METERLINE_COMMITTED_DISCOUNT,
} from '../src/lib/costEngine.ts';
import { getModelById } from '../src/lib/models.ts';
import type { WorkloadLine } from '../src/lib/types.ts';

describe('TokenAudit deterministic cost engine', () => {
  it('computes exact baseline monthly spend from published per-1M token rates', () => {
    const gpt4o = getModelById('gpt-4o'); // $2.50 in / $10.00 out
    // 100k reqs * 1,000 input = 100M input ($250) + 100k * 500 output = 50M output ($500) => $750
    const cost = computeRawMonthlyCost(gpt4o, 100_000, 1_000, 500);
    expect(cost).toBeCloseTo(750, 6);
  });

  it('proves optimization levers never double-count and follow strict additive waterfall', () => {
    const line: WorkloadLine = {
      id: 'waterfall-test',
      label: 'Support Bot',
      provider: 'openai',
      modelId: 'gpt-4o', // $2.50 / $10.00
      requestsPerMonth: 100_000,
      avgInputTokens: 3_000,
      avgOutputTokens: 400,
      taskType: 'chat',
      qualityRequirement: 'good_enough',
      repeatedPrefixPct: 70, // 2,100 prefix tokens >= 1,024 min
      batchablePct: 50,
    };

    const result = calculateLineBreakdown(line);

    // 1. Recommended model should be strictly cheaper than GPT-4o
    expect(result.recommendedModel.id).not.toBe('gpt-4o');
    expect(result.downgradeSavingsUsd).toBeGreaterThan(0);

    // 2. Caching must be computed on the RECOMMENDED model, never GPT-4o!
    const expectedCacheOnRecommended = computeCachingSavings(
      result.recommendedModel,
      line.requestsPerMonth,
      line.avgInputTokens,
      line.repeatedPrefixPct,
    ).savingsUsd;
    const hypotheticalCacheOnOldModel = computeCachingSavings(
      result.currentModel,
      line.requestsPerMonth,
      line.avgInputTokens,
      line.repeatedPrefixPct,
    ).savingsUsd;

    expect(result.cachingSavingsUsd).toBeCloseTo(expectedCacheOnRecommended, 6);
    expect(result.cachingSavingsUsd).toBeLessThan(hypotheticalCacheOnOldModel);

    // 3. Exact additive invariant: sum of all 5 levers == current - final
    const leverSum =
      result.downgradeSavingsUsd +
      result.cachingSavingsUsd +
      result.batchSavingsUsd +
      result.routingSavingsUsd +
      result.committedSavingsUsd;

    expect(leverSum).toBeCloseTo(result.currentMonthlyUsd - result.finalMonthlyUsd, 6);
    expect(result.committedSavingsUsd).toBeCloseTo(
      result.selfServeMonthlyUsd * METERLINE_COMMITTED_DISCOUNT,
      6,
    );
  });

  it('enforces task capability gates and never recommends unsuitable models for agentic tasks', () => {
    const agentLine: WorkloadLine = {
      id: 'agent-gate',
      label: 'Multi-step Tool Agent',
      provider: 'anthropic',
      modelId: 'claude-opus-5.5',
      requestsPerMonth: 20_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 500,
      taskType: 'agentic',
      qualityRequirement: 'cheapest',
      repeatedPrefixPct: 0,
      batchablePct: 0,
    };

    const result = calculateLineBreakdown(agentLine);
    // Small 8B / nano models rated 'unsuitable' for agentic must never be selected
    expect(result.recommendedModel.taskCapability.agentic).not.toBe('unsuitable');
    expect(result.recommendedModel.id).not.toBe('llama-3.1-8b-instant');
    expect(result.recommendedModel.id).not.toBe('ministral-8b');
  });

  it('respects minimum cacheable token threshold (no savings below 1,024 prefix tokens on OpenAI)', () => {
    const gpt5 = getModelById('gpt-5');
    // 1,000 input tokens * 50% = 500 prefix tokens < 1,024 min
    const caching = computeCachingSavings(gpt5, 50_000, 1_000, 50);
    expect(caching.savingsUsd).toBe(0);
    expect(caching.note).toContain('1024');
  });

  it('prevents Groq batch and prompt caching from stacking/double-counting', () => {
    const groqLine: WorkloadLine = {
      id: 'groq-no-stack',
      label: 'Groq 70B Pipeline',
      provider: 'groq',
      modelId: 'llama-3.3-70b-versatile',
      requestsPerMonth: 100_000,
      avgInputTokens: 2_500,
      avgOutputTokens: 250,
      taskType: 'rag',
      qualityRequirement: 'frontier', // keeps flagship/no downgrade if none frontier, falls back to current
      repeatedPrefixPct: 80,
      batchablePct: 100,
    };

    const result = calculateLineBreakdown(groqLine);
    // Total self-serve savings must never exceed 100% of baseline cost
    expect(result.selfServeMonthlyUsd).toBeGreaterThanOrEqual(0);
    const totalLevers =
      result.downgradeSavingsUsd +
      result.cachingSavingsUsd +
      result.batchSavingsUsd +
      result.routingSavingsUsd +
      result.committedSavingsUsd;
    expect(totalLevers).toBeCloseTo(result.currentMonthlyUsd - result.finalMonthlyUsd, 6);
  });

  it('classifies >$1,000/mo savings as high_savings and <$50/mo as already_efficient', () => {
    const highSpendSummary = calculateAuditSummary([
      {
        id: 'heavy',
        label: 'Heavy GPT-4o Chat',
        provider: 'openai',
        modelId: 'gpt-4o',
        requestsPerMonth: 500_000,
        avgInputTokens: 2_000,
        avgOutputTokens: 500,
        taskType: 'chat',
        qualityRequirement: 'good_enough',
        repeatedPrefixPct: 60,
        batchablePct: 20,
      },
    ]);
    expect(highSpendSummary.totalMonthlySavingsUsd).toBeGreaterThan(1000);
    expect(highSpendSummary.tierClassification).toBe('high_savings');

    const leanSummary = calculateAuditSummary([
      {
        id: 'lean',
        label: 'Lean 8B Tagger',
        provider: 'groq',
        modelId: 'llama-3.1-8b-instant',
        requestsPerMonth: 50_000,
        avgInputTokens: 300,
        avgOutputTokens: 20,
        taskType: 'classification',
        qualityRequirement: 'cheapest',
        repeatedPrefixPct: 0,
        batchablePct: 0,
      },
    ]);
    expect(leanSummary.totalMonthlySavingsUsd).toBeLessThan(50);
    expect(leanSummary.tierClassification).toBe('already_efficient');
  });
});
