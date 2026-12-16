```typescript
import axios from 'axios';
import type {
  InferredFieldKey,
  ProviderId,
  QualityRequirement,
  TaskType,
  WorkloadLine,
} from '../lib/types';

export interface BackendHealthResponse {
  status: string;
  service: string;
  version: string;
  phase: string;
  timestamp: string;
  capabilities: Record<string, string>;
}

export interface BackendModelPricing {
  id: string;
  provider: string;
  modelId: string;
  displayName: string;
  tier: string;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  cacheWritePerMillion: number | null;
  cacheReadPerMillion: number | null;
  batchDiscountPct: number;
  minCacheTokens: number;
  supportsCaching: boolean;
  supportsBatch: boolean;
  sourceUrl: string;
}

export interface BackendWorkloadRequest {
  name: string;
  provider: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType:
    | 'CHAT'
    | 'CLASSIFICATION'
    | 'SUMMARIZATION'
    | 'CODE_GENERATION'
    | 'RAG_QA'
    | 'AGENTIC';
  qualityRequirement: 'FRONTIER' | 'GOOD_ENOUGH' | 'CHEAPEST';
  repeatedPrefixPct: number;
  batchEligiblePct: number;
  intakeSource: 'MANUAL' | 'AI_INTAKE';
}

export interface BackendWorkloadResponse extends BackendWorkloadRequest {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExtractedWorkloadDto {
  name: string;
  provider: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: BackendWorkloadRequest['taskType'];
  qualityRequirement: BackendWorkloadRequest['qualityRequirement'];
  repeatedPrefixPct: number;
  batchEligiblePct: number;
  inferredFields: string[];
  inferenceNote?: string;
}

export interface AIIntakeResponse {
  workloads: ExtractedWorkloadDto[];
  requiresUserConfirmation: boolean;
}

export interface AlternativeModelDto {
  modelId: string;
  modelName: string;
  provider: string;
  tier: string;
  capabilityForTask: string;
  rawMonthlyCostUsd: number;
  savingsVsCurrentUsd: number;
  tradeOffNote: string;
}

export interface WorkloadBreakdownDto {
  workloadName: string;
  currentProvider: string;
  currentModelId: string;
  currentModelName: string;
  recommendedProvider: string;
  recommendedModelId: string;
  recommendedModelName: string;
  routingTargetModelId?: string | null;
  routingTargetModelName?: string | null;
  routingSplitPct: number;
  routingReason?: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: string;
  qualityRequirement: string;
  currentMonthlyUsd: number;
  postDowngradeUsd?: number;
  postCachingUsd?: number;
  postBatchUsd?: number;
  postRoutingUsd?: number;
  optimizedMonthlyUsd: number;
  downgradeSavingsUsd: number;
  cachingSavingsUsd: number;
  cachingNote?: string;
  batchSavingsUsd: number;
  batchNote?: string;
  routingSavingsUsd: number;
  committedSavingsUsd: number;
  reasonSummary: string;
  topThreeOptions: AlternativeModelDto[];
}

export interface OptimizationReportData {
  reportId?: string;
  shareToken?: string;
  title: string;
  createdAt: string;
  currentMonthlyUsd: number;
  selfServeMonthlyUsd: number;
  optimizedMonthlyUsd: number;
  selfServeMonthlySavingsUsd: number;
  committedMonthlySavingsUsd: number;
  monthlySavingsUsd: number;
  annualSavingsUsd: number;
  savingsPct: number;
  downgradeSavingsUsd: number;
  cachingSavingsUsd: number;
  batchSavingsUsd: number;
  routingSavingsUsd: number;
  committedSavingsUsd: number;
  committedAssumptionLabel: string;
  tierClassification: string;
  workloads: WorkloadBreakdownDto[];
  isOfflinePreview?: boolean;
}

export interface EmailReportResponse {
  sent: boolean;
  shareToken: string;
  publicUrl: string;
  message: string;
}

// Production backend configuration
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://llm-cost-optimizer-api.onrender.com';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

const TASK_TO_BACKEND: Record<TaskType, BackendWorkloadRequest['taskType']> = {
  chat: 'CHAT',
  classification: 'CLASSIFICATION',
  summarisation: 'SUMMARIZATION',
  code: 'CODE_GENERATION',
  rag: 'RAG_QA',
  agentic: 'AGENTIC',
};

const BACKEND_TO_TASK: Record<string, TaskType> = {
  CHAT: 'chat',
  CLASSIFICATION: 'classification',
  SUMMARIZATION: 'summarisation',
  CODE_GENERATION: 'code',
  RAG_QA: 'rag',
  AGENTIC: 'agentic',
};

const QUALITY_TO_BACKEND: Record<QualityRequirement, BackendWorkloadRequest['qualityRequirement']> = {
  frontier: 'FRONTIER',
  good_enough: 'GOOD_ENOUGH',
  cheapest: 'CHEAPEST',
};

const BACKEND_TO_QUALITY: Record<string, QualityRequirement> = {
  FRONTIER: 'frontier',
  GOOD_ENOUGH: 'good_enough',
  CHEAPEST: 'cheapest',
};

export function toBackendWorkloadPayload(
  line: WorkloadLine,
  intakeSource: 'MANUAL' | 'AI_INTAKE' = 'MANUAL',
): BackendWorkloadRequest {
  return {
    name: line.label,
    provider: line.provider,
    modelId: line.modelId,
    requestsPerMonth: line.requestsPerMonth,
    avgInputTokens: line.avgInputTokens,
    avgOutputTokens: line.avgOutputTokens,
    taskType: TASK_TO_BACKEND[line.taskType],
    qualityRequirement: QUALITY_TO_BACKEND[line.qualityRequirement],
    repeatedPrefixPct: line.repeatedPrefixPct,
    batchEligiblePct: line.batchablePct,
    intakeSource,
  };
}

export function fromExtractedWorkload(
  dto: ExtractedWorkloadDto,
  idx: number,
): WorkloadLine {
  const normalizedProvider = dto.provider.toLowerCase() as ProviderId;

  return {
    id: `ai-${Date.now()}-${idx}`,
    label: dto.name,
    provider: normalizedProvider,
    modelId: dto.modelId,
    requestsPerMonth: dto.requestsPerMonth,
    avgInputTokens: dto.avgInputTokens,
    avgOutputTokens: dto.avgOutputTokens,
    taskType: BACKEND_TO_TASK[dto.taskType] ?? 'chat',
    qualityRequirement:
      BACKEND_TO_QUALITY[dto.qualityRequirement] ?? 'good_enough',
    repeatedPrefixPct: dto.repeatedPrefixPct,
    batchablePct: dto.batchEligiblePct,
    inferredFields: (dto.inferredFields || []) as InferredFieldKey[],
    inferenceNote: dto.inferenceNote,
  };
}

export async function getBackendHealth(): Promise<BackendHealthResponse> {
  const response = await apiClient.get<BackendHealthResponse>('/health');
  return response.data;
}

export async function listBackendModels(
  provider?: string,
): Promise<BackendModelPricing[]> {
  const response = await apiClient.get<BackendModelPricing[]>('/v1/models', {
    params: provider ? { provider } : undefined,
  });
  return response.data;
}

export async function createBackendWorkload(
  payload: BackendWorkloadRequest,
): Promise<BackendWorkloadResponse> {
  const response = await apiClient.post<BackendWorkloadResponse>(
    '/v1/workloads',
    payload,
  );
  return response.data;
}

export async function parseAiIntake(
  description: string,
): Promise<AIIntakeResponse> {
  const response = await apiClient.post<AIIntakeResponse>(
    '/v1/intake/parse',
    { description },
  );
  return response.data;
}

export async function runBackendOptimization(
  title: string,
  workloads: WorkloadLine[],
): Promise<OptimizationReportData> {
  const payload = {
    title,
    workloads: workloads.map((w) => toBackendWorkloadPayload(w)),
  };

  const response = await apiClient.post<OptimizationReportData>(
    '/v1/optimize',
    payload,
  );
  return response.data;
}

export async function getPublicReport(
  shareToken: string,
): Promise<OptimizationReportData> {
  const response = await apiClient.get<OptimizationReportData>(
    `/v1/reports/${shareToken}`,
  );
  return response.data;
}

export async function emailOptimizationReport(
  shareToken: string,
  email: string,
  companyName?: string,
): Promise<EmailReportResponse> {
  const response = await apiClient.post<EmailReportResponse>(
    `/v1/reports/${shareToken}/email`,
    { email, companyName },
  );
  return response.data;
}

const LOCAL_REPORTS_STORAGE_KEY = 'llm_cost_optimizer_shared_reports_v1';

function generateLocalShareToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '').slice(0, 14);
  }

  return Math.random().toString(36).slice(2, 14);
}

export function saveLocalReportSnapshot(
  report: OptimizationReportData,
): OptimizationReportData {
  const shareToken = report.shareToken || generateLocalShareToken();

  const saved: OptimizationReportData = {
    ...report,
    shareToken,
  };

  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(LOCAL_REPORTS_STORAGE_KEY);

      const map = raw
        ? (JSON.parse(raw) as Record<string, OptimizationReportData>)
        : {};

      map[shareToken] = saved;

      window.localStorage.setItem(
        LOCAL_REPORTS_STORAGE_KEY,
        JSON.stringify(map),
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  return saved;
}

export function getLocalReportSnapshot(
  shareToken: string,
): OptimizationReportData | null {
  if (typeof window === 'undefined' || !shareToken) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(LOCAL_REPORTS_STORAGE_KEY);

    if (!raw) return null;

    const map = JSON.parse(raw) as Record<string, OptimizationReportData>;

    return map[shareToken] ?? null;
  } catch {
    return null;
  }
}
```
