import { useCallback, useEffect, useState } from 'react';
import { getModelsForProvider } from '../lib/models';
import type { ProviderId, QualityRequirement, TaskType, WorkloadLine } from '../lib/types';

export const WORKLOAD_STORAGE_KEY = 'llm-cost-optimizer:workloads:v1';

export type WorkloadFormErrors = Partial<
  Record<
    | 'label'
    | 'provider'
    | 'modelId'
    | 'requestsPerMonth'
    | 'avgInputTokens'
    | 'avgOutputTokens'
    | 'repeatedPrefixPct'
    | 'batchablePct',
    string
  >
>;

export const SAMPLE_WORKLOAD_LINES: WorkloadLine[] = [
  {
    id: 'sample-support-chat',
    label: 'Customer Support Chat',
    provider: 'openai',
    modelId: 'gpt-4o',
    requestsPerMonth: 40000,
    avgInputTokens: 2200,
    avgOutputTokens: 380,
    taskType: 'chat',
    qualityRequirement: 'good_enough',
    repeatedPrefixPct: 65,
    batchablePct: 0,
  },
  {
    id: 'sample-ticket-tagger',
    label: 'Nightly Ticket Classification',
    provider: 'openai',
    modelId: 'gpt-4o',
    requestsPerMonth: 200000,
    avgInputTokens: 650,
    avgOutputTokens: 45,
    taskType: 'classification',
    qualityRequirement: 'cheapest',
    repeatedPrefixPct: 35,
    batchablePct: 100,
  },
  {
    id: 'sample-code-copilot',
    label: 'PR Code Review Copilot',
    provider: 'anthropic',
    modelId: 'claude-opus-5.5',
    requestsPerMonth: 18000,
    avgInputTokens: 4200,
    avgOutputTokens: 700,
    taskType: 'code',
    qualityRequirement: 'frontier',
    repeatedPrefixPct: 50,
    batchablePct: 15,
  },
];

export function createEmptyWorkload(): Omit<WorkloadLine, 'id'> {
  const defaultProvider: ProviderId = 'openai';
  const defaultModels = getModelsForProvider(defaultProvider);
  return {
    label: '',
    provider: defaultProvider,
    modelId: defaultModels[0]?.id ?? 'gpt-4o',
    requestsPerMonth: 50000,
    avgInputTokens: 1500,
    avgOutputTokens: 350,
    taskType: 'chat' as TaskType,
    qualityRequirement: 'good_enough' as QualityRequirement,
    repeatedPrefixPct: 40,
    batchablePct: 0,
  };
}

export function validateWorkload(draft: Omit<WorkloadLine, 'id'>): WorkloadFormErrors {
  const errors: WorkloadFormErrors = {};

  if (!draft.label.trim()) {
    errors.label = 'Enter a short name for this workload.';
  } else if (draft.label.trim().length < 2 || draft.label.trim().length > 160) {
    errors.label = 'Workload name must be between 2 and 160 characters.';
  }

  if (!draft.provider) {
    errors.provider = 'Select an AI provider.';
  }

  if (!draft.modelId) {
    errors.modelId = 'Select a model.';
  }

  if (!Number.isFinite(draft.requestsPerMonth) || draft.requestsPerMonth < 1) {
    errors.requestsPerMonth = 'Enter at least 1 monthly request.';
  } else if (draft.requestsPerMonth > 1_000_000_000) {
    errors.requestsPerMonth = 'Monthly requests cannot exceed 1,000,000,000.';
  }

  if (!Number.isFinite(draft.avgInputTokens) || draft.avgInputTokens < 1) {
    errors.avgInputTokens = 'Average input tokens must be at least 1.';
  } else if (draft.avgInputTokens > 2_000_000) {
    errors.avgInputTokens = 'Average input tokens cannot exceed 2,000,000.';
  }

  if (!Number.isFinite(draft.avgOutputTokens) || draft.avgOutputTokens < 1) {
    errors.avgOutputTokens = 'Average output tokens must be at least 1.';
  } else if (draft.avgOutputTokens > 500_000) {
    errors.avgOutputTokens = 'Average output tokens cannot exceed 500,000.';
  }

  if (
    !Number.isFinite(draft.repeatedPrefixPct) ||
    draft.repeatedPrefixPct < 0 ||
    draft.repeatedPrefixPct > 100
  ) {
    errors.repeatedPrefixPct = 'Percentage must be between 0 and 100.';
  }

  if (!Number.isFinite(draft.batchablePct) || draft.batchablePct < 0 || draft.batchablePct > 100) {
    errors.batchablePct = 'Percentage must be between 0 and 100.';
  }

  return errors;
}

function loadFromStorage(): WorkloadLine[] {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(WORKLOAD_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is WorkloadLine =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.label === 'string' &&
        typeof item.provider === 'string' &&
        typeof item.modelId === 'string' &&
        typeof item.requestsPerMonth === 'number',
    );
  } catch {
    return [];
  }
}

export function useWorkloadDrafts() {
  const [workloads, setWorkloads] = useState<WorkloadLine[]>(() => loadFromStorage());
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(() => {
    const existing = loadFromStorage();
    return existing.length > 0 ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null;
  });

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      window.localStorage.setItem(WORKLOAD_STORAGE_KEY, JSON.stringify(workloads));
      setLastSavedAt(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      );
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [workloads]);

  const addWorkload = useCallback((draft: Omit<WorkloadLine, 'id'>) => {
    const id = `wl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const next: WorkloadLine = { ...draft, id, label: draft.label.trim() };
    setWorkloads((prev) => [next, ...prev]);
    return next;
  }, []);

  const updateWorkload = useCallback((id: string, draft: Omit<WorkloadLine, 'id'>) => {
    setWorkloads((prev) =>
      prev.map((item) => (item.id === id ? { ...draft, id, label: draft.label.trim() } : item)),
    );
  }, []);

  const removeWorkload = useCallback((id: string) => {
    setWorkloads((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const duplicateWorkload = useCallback((id: string) => {
    setWorkloads((prev) => {
      const target = prev.find((item) => item.id === id);
      if (!target) {
        return prev;
      }
      const copy: WorkloadLine = {
        ...target,
        id: `wl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        label: `${target.label} (Copy)`,
      };
      const index = prev.findIndex((item) => item.id === id);
      const next = [...prev];
      next.splice(index + 1, 0, copy);
      return next;
    });
  }, []);

  const appendWorkloads = useCallback((items: WorkloadLine[]) => {
    setWorkloads((prev) => [...items, ...prev]);
  }, []);

  const loadSampleWorkloads = useCallback(() => {
    const cloned = SAMPLE_WORKLOAD_LINES.map((item) => ({
      ...item,
      id: `${item.id}-${Date.now()}`,
    }));
    setWorkloads(cloned);
  }, []);

  const clearWorkloads = useCallback(() => {
    setWorkloads([]);
  }, []);

  return {
    workloads,
    lastSavedAt,
    addWorkload,
    appendWorkloads,
    updateWorkload,
    removeWorkload,
    duplicateWorkload,
    loadSampleWorkloads,
    clearWorkloads,
  };
}
