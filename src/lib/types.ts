export type ProviderId =
  | 'openai'
  | 'anthropic'
  | 'google'
  | 'mistral'
  | 'deepseek'
  | 'groq';

export type ModelTier = 'flagship' | 'mid' | 'smallest';

export type TaskType =
  | 'chat'
  | 'classification'
  | 'summarisation'
  | 'code'
  | 'rag'
  | 'agentic';

export type QualityRequirement = 'frontier' | 'good_enough' | 'cheapest';

export type TaskCapability = 'frontier' | 'strong' | 'capable' | 'unsuitable';

export interface CachingPricing {
  supported: boolean;
  readPer1M: number;
  writePer1M: number;
  minPrefixTokens: number;
  ttlMinutes: number;
  notes: string;
}

export interface LlmModelSpec {
  id: string;
  provider: ProviderId;
  providerName: string;
  name: string;
  tier: ModelTier;
  inputPer1M: number;
  outputPer1M: number;
  batchDiscount: number; // e.g. 0.5 for 50% off
  batchStacksWithCache: boolean;
  caching: CachingPricing;
  taskCapability: Record<TaskType, TaskCapability>;
  benchmarkSummary: string;
  pricingUrl: string;
}

export type InferredFieldKey =
  | 'provider'
  | 'modelId'
  | 'requestsPerMonth'
  | 'avgInputTokens'
  | 'avgOutputTokens'
  | 'taskType'
  | 'qualityRequirement'
  | 'repeatedPrefixPct'
  | 'batchablePct';

export interface WorkloadLine {
  id: string;
  label: string;
  provider: ProviderId;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPct: number;
  batchablePct: number;
  inferredFields?: InferredFieldKey[];
  inferenceNote?: string;
}

export interface ModelComparisonOption {
  modelId: string;
  modelName: string;
  providerName: string;
  tier: ModelTier;
  capabilityForTask: TaskCapability;
  rawMonthlyCostUsd: number;
  savingsVsCurrentUsd: number;
  tradeOffNote: string;
}

export interface LineCostBreakdown {
  lineId: string;
  label: string;
  currentModel: LlmModelSpec;
  recommendedModel: LlmModelSpec;
  routingTargetModel: LlmModelSpec | null;
  routingSplitPct: number;
  routingReason: string;
  currentMonthlyUsd: number;
  postDowngradeUsd: number;
  postCachingUsd: number;
  postBatchUsd: number;
  postRoutingUsd: number;
  postCommittedUsd: number;
  downgradeSavingsUsd: number;
  cachingSavingsUsd: number;
  cachingNote: string;
  batchSavingsUsd: number;
  batchNote: string;
  routingSavingsUsd: number;
  committedSavingsUsd: number;
  selfServeMonthlyUsd: number;
  finalMonthlyUsd: number;
  totalMonthlySavingsUsd: number;
  reasonSummary: string;
  topThreeOptions: ModelComparisonOption[];
}

export interface AuditSummary {
  currentMonthlyUsd: number;
  selfServeMonthlyUsd: number;
  finalMonthlyUsd: number;
  selfServeMonthlySavingsUsd: number;
  committedMonthlySavingsUsd: number;
  totalMonthlySavingsUsd: number;
  annualSavingsUsd: number;
  savingsPct: number;
  leverTotals: {
    downgrade: number;
    caching: number;
    batch: number;
    routing: number;
    committed: number;
  };
  tierClassification: 'high_savings' | 'standard' | 'already_efficient';
  lines: LineCostBreakdown[];
}

export interface PublicReportPayload {
  id: string;
  title: string;
  createdAt: string;
  workloads: WorkloadLine[];
  summary: AuditSummary;
}
