import { z } from 'zod';
import { MODEL_MAP, MODELS } from './models.ts';
import type {
  InferredFieldKey,
  ProviderId,
  QualityRequirement,
  TaskType,
  WorkloadLine,
} from './types.ts';

export const MAX_INTAKE_CHARS = 1200;

const ProviderEnum = z.enum([
  'openai',
  'anthropic',
  'google',
  'mistral',
  'deepseek',
  'groq',
]);

const TaskTypeEnum = z.enum([
  'chat',
  'classification',
  'summarisation',
  'code',
  'rag',
  'agentic',
]);

const QualityEnum = z.enum(['frontier', 'good_enough', 'cheapest']);

const InferredFieldEnum = z.enum([
  'provider',
  'modelId',
  'requestsPerMonth',
  'avgInputTokens',
  'avgOutputTokens',
  'taskType',
  'qualityRequirement',
  'repeatedPrefixPct',
  'batchablePct',
]);

export const IntakeLineSchema = z.object({
  label: z.string().min(1).max(100),
  provider: ProviderEnum,
  modelId: z.string().min(1).max(80),
  requestsPerMonth: z.number().finite().min(1).max(1_000_000_000),
  avgInputTokens: z.number().finite().min(10).max(2_000_000),
  avgOutputTokens: z.number().finite().min(1).max(500_000),
  taskType: TaskTypeEnum,
  qualityRequirement: QualityEnum,
  repeatedPrefixPct: z.number().finite().min(0).max(100),
  batchablePct: z.number().finite().min(0).max(100),
  inferredFields: z.array(InferredFieldEnum).default([]),
  inferenceNote: z.string().max(260).optional(),
});

export const IntakeResponseSchema = z.object({
  workloads: z.array(IntakeLineSchema).min(1).max(8),
});

export type ValidatedIntakeResponse = z.infer<typeof IntakeResponseSchema>;

export const INTAKE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    workloads: {
      type: 'array',
      description: 'List of distinct LLM workload lines extracted from the user description.',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string', description: 'Short name for this workload, e.g. Support Chatbot.' },
          provider: {
            type: 'string',
            enum: ['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq'],
          },
          modelId: {
            type: 'string',
            enum: MODELS.map((m) => m.id),
          },
          requestsPerMonth: { type: 'integer', description: 'Estimated monthly requests.' },
          avgInputTokens: { type: 'integer', description: 'Estimated average input tokens per request.' },
          avgOutputTokens: { type: 'integer', description: 'Estimated average output tokens per request.' },
          taskType: {
            type: 'string',
            enum: ['chat', 'classification', 'summarisation', 'code', 'rag', 'agentic'],
          },
          qualityRequirement: {
            type: 'string',
            enum: ['frontier', 'good_enough', 'cheapest'],
          },
          repeatedPrefixPct: {
            type: 'integer',
            description: '0-100 percentage of input tokens that are a repeated system prompt or shared prefix.',
          },
          batchablePct: {
            type: 'integer',
            description: '0-100 percentage of requests that can wait up to 24 hours.',
          },
          inferredFields: {
            type: 'array',
            items: {
              type: 'string',
              enum: [
                'provider',
                'modelId',
                'requestsPerMonth',
                'avgInputTokens',
                'avgOutputTokens',
                'taskType',
                'qualityRequirement',
                'repeatedPrefixPct',
                'batchablePct',
              ],
            },
            description: 'Field names that were estimated/inferred rather than explicitly stated by the user.',
          },
          inferenceNote: {
            type: 'string',
            description: 'Brief 1-sentence note explaining which values were inferred and why.',
          },
        },
        required: [
          'label',
          'provider',
          'modelId',
          'requestsPerMonth',
          'avgInputTokens',
          'avgOutputTokens',
          'taskType',
          'qualityRequirement',
          'repeatedPrefixPct',
          'batchablePct',
          'inferredFields',
        ],
      },
    },
  },
  required: ['workloads'],
};

const MODEL_ALIASES: Record<string, string> = {
  'gpt-4': 'gpt-4o',
  'gpt-4-turbo': 'gpt-4o',
  'gpt-4o-mini': 'gpt-5-nano',
  'gpt4': 'gpt-4o',
  'claude-3.5-sonnet': 'claude-sonnet-5.5',
  'claude-sonnet': 'claude-sonnet-5.5',
  'claude-opus': 'claude-opus-5.5',
  'claude-haiku': 'claude-haiku-5.5',
  'gemini-pro': 'gemini-2.5-pro',
  'gemini-flash': 'gemini-2.5-flash',
  'mistral-large': 'mistral-large-3',
  'mistral-small': 'mistral-small-4',
  'deepseek-chat': 'deepseek-flash',
  'deepseek-reasoner': 'deepseek-v4-pro',
  'llama-3-70b': 'llama-3.3-70b-versatile',
  'llama-70b': 'llama-3.3-70b-versatile',
  'llama-8b': 'llama-3.1-8b-instant',
};

function resolveModelSpec(rawModelId: string, rawProvider: ProviderId): {
  provider: ProviderId;
  modelId: string;
  wasAliased: boolean;
} {
  const lower = rawModelId.trim().toLowerCase();
  if (MODEL_MAP[lower]) {
    const spec = MODEL_MAP[lower]!;
    return { provider: spec.provider, modelId: spec.id, wasAliased: false };
  }
  if (MODEL_ALIASES[lower]) {
    const mapped = MODEL_MAP[MODEL_ALIASES[lower]!]!;
    return { provider: mapped.provider, modelId: mapped.id, wasAliased: true };
  }
  const providerFallback = MODELS.find((m) => m.provider === rawProvider);
  if (providerFallback) {
    return { provider: providerFallback.provider, modelId: providerFallback.id, wasAliased: true };
  }
  return { provider: 'openai', modelId: 'gpt-4o', wasAliased: true };
}

export function parseAndValidateIntakeJson(rawJsonText: string): {
  ok: true;
  workloads: WorkloadLine[];
} | {
  ok: false;
  error: string;
} {
  let parsedUnknown: unknown;
  try {
    const trimmed = rawJsonText.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    parsedUnknown = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: 'Model output was not valid JSON.' };
  }

  const parsed = IntakeResponseSchema.safeParse(parsedUnknown);
  if (!parsed.success) {
    return {
      ok: false,
      error: `Structured output failed schema validation: ${parsed.error.issues[0]?.message ?? 'invalid shape'}`,
    };
  }

  const workloads: WorkloadLine[] = parsed.data.workloads.map((line, idx) => {
    const resolved = resolveModelSpec(line.modelId, line.provider as ProviderId);
    const inferredSet = new Set<InferredFieldKey>(line.inferredFields as InferredFieldKey[]);
    if (resolved.wasAliased) {
      inferredSet.add('modelId');
    }

    return {
      id: `line-${Date.now()}-${idx + 1}`,
      label: line.label.trim(),
      provider: resolved.provider,
      modelId: resolved.modelId,
      requestsPerMonth: Math.round(line.requestsPerMonth),
      avgInputTokens: Math.round(line.avgInputTokens),
      avgOutputTokens: Math.round(line.avgOutputTokens),
      taskType: line.taskType as TaskType,
      qualityRequirement: line.qualityRequirement as QualityRequirement,
      repeatedPrefixPct: Math.round(Math.min(100, Math.max(0, line.repeatedPrefixPct))),
      batchablePct: Math.round(Math.min(100, Math.max(0, line.batchablePct))),
      inferredFields: Array.from(inferredSet),
      inferenceNote: line.inferenceNote?.trim(),
    };
  });

  return { ok: true, workloads };
}
