import React, { useMemo, useState } from 'react';
import { ExternalLink, Save, X } from 'lucide-react';
import {
  getModelById,
  getModelsForProvider,
  PROVIDER_LABELS,
  QUALITY_LABELS,
  TASK_TYPE_LABELS,
} from '../../lib/models';
import type { ProviderId, QualityRequirement, TaskType, WorkloadLine } from '../../lib/types';
import {
  createEmptyWorkload,
  validateWorkload,
  type WorkloadFormErrors,
} from '../../hooks/useWorkloadDrafts';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Tooltip } from '../ui/Tooltip';

interface WorkloadFormProps {
  initialWorkload?: WorkloadLine | null;
  onSubmit: (draft: Omit<WorkloadLine, 'id'>) => void;
  onCancel: () => void;
}

const PROVIDERS = Object.keys(PROVIDER_LABELS) as ProviderId[];
const TASK_TYPES = Object.keys(TASK_TYPE_LABELS) as TaskType[];
const QUALITY_OPTIONS: { value: QualityRequirement; label: string; hint: string }[] = [
  {
    value: 'frontier',
    label: QUALITY_LABELS.frontier,
    hint: 'Keep flagship-grade reasoning & accuracy.',
  },
  {
    value: 'good_enough',
    label: QUALITY_LABELS.good_enough,
    hint: 'Allow mid-tier or strong alternatives.',
  },
  {
    value: 'cheapest',
    label: QUALITY_LABELS.cheapest,
    hint: 'Use smallest model that passes task gate.',
  },
];

const TIER_LABEL: Record<string, string> = {
  flagship: 'Flagship',
  mid: 'Mid-Tier',
  smallest: 'Small / Fast',
};

export function WorkloadForm({ initialWorkload, onSubmit, onCancel }: WorkloadFormProps) {
  const [draft, setDraft] = useState<Omit<WorkloadLine, 'id'>>(() => {
    if (initialWorkload) {
      const { id: _id, inferredFields: _inferred, inferenceNote: _note, ...rest } = initialWorkload;
      return rest;
    }
    return createEmptyWorkload();
  });

  const [errors, setErrors] = useState<WorkloadFormErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);

  const availableModels = useMemo(() => getModelsForProvider(draft.provider), [draft.provider]);
  const selectedModel = useMemo(() => getModelById(draft.modelId), [draft.modelId]);

  const estimatedBaselineMonthly = useMemo(() => {
    const req = Math.max(0, draft.requestsPerMonth || 0);
    const inputCost = (req * Math.max(0, draft.avgInputTokens || 0) * selectedModel.inputPer1M) / 1_000_000;
    const outputCost = (req * Math.max(0, draft.avgOutputTokens || 0) * selectedModel.outputPer1M) / 1_000_000;
    return inputCost + outputCost;
  }, [draft.requestsPerMonth, draft.avgInputTokens, draft.avgOutputTokens, selectedModel]);

  const updateField = <K extends keyof Omit<WorkloadLine, 'id'>>(
    key: K,
    value: Omit<WorkloadLine, 'id'>[K],
  ) => {
    setDraft((prev) => {
      const next = { ...prev, [key]: value };
      if (submittedOnce) {
        setErrors(validateWorkload(next));
      }
      return next;
    });
  };

  const handleProviderChange = (nextProvider: ProviderId) => {
    const providerModels = getModelsForProvider(nextProvider);
    const nextModelId = providerModels[0]?.id ?? '';
    setDraft((prev) => {
      const next = { ...prev, provider: nextProvider, modelId: nextModelId };
      if (submittedOnce) {
        setErrors(validateWorkload(next));
      }
      return next;
    });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmittedOnce(true);
    const nextErrors = validateWorkload(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    onSubmit(draft);
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
            {initialWorkload ? 'Edit Workload Configuration' : 'Add AI Workload'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Configure provider, model, token footprint, and optimization eligibility.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close workload form"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Workload Name */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-1.5">
              <label
                htmlFor="workload-name"
                className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
              >
                Workload Name
              </label>
              <Tooltip
                label="Workload name help"
                content="Give each distinct AI feature or batch pipeline its own line (e.g., Support Chatbot, Invoice Extractor)."
              />
            </div>
            <input
              id="workload-name"
              type="text"
              placeholder="e.g., Customer Support Chatbot"
              value={draft.label}
              onChange={(e) => updateField('label', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.label && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.label}
              </p>
            )}
          </div>

          {/* Provider */}
          <div>
            <label
              htmlFor="workload-provider"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
            >
              AI Provider
            </label>
            <select
              id="workload-provider"
              value={draft.provider}
              onChange={(e) => handleProviderChange(e.target.value as ProviderId)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {PROVIDERS.map((p) => (
                <option key={p} value={p}>
                  {PROVIDER_LABELS[p]}
                </option>
              ))}
            </select>
            {errors.provider && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.provider}
              </p>
            )}
          </div>

          {/* Model */}
          <div>
            <label
              htmlFor="workload-model"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
            >
              AI Model
            </label>
            <select
              id="workload-model"
              value={draft.modelId}
              onChange={(e) => updateField('modelId', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {availableModels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({TIER_LABEL[m.tier]} — ${m.inputPer1M.toFixed(2)} / ${m.outputPer1M.toFixed(2)} per 1M)
                </option>
              ))}
            </select>
            {errors.modelId && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.modelId}
              </p>
            )}
          </div>
        </div>

        {/* Traceable Model Pricing Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600 dark:text-slate-300">
            <span>
              Tier:{' '}
              <strong className="font-semibold text-slate-900 dark:text-white">
                {TIER_LABEL[selectedModel.tier]}
              </strong>
            </span>
            <span className="font-mono tabular-nums">
              Input: ${selectedModel.inputPer1M.toFixed(2)}/1M
            </span>
            <span className="font-mono tabular-nums">
              Output: ${selectedModel.outputPer1M.toFixed(2)}/1M
            </span>
            <span className="font-mono tabular-nums">
              Est. Baseline: ${estimatedBaselineMonthly.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/mo
            </span>
          </div>
          <a
            href={selectedModel.pricingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          >
            Official pricing docs
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Volume & Tokens */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="workload-requests"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
            >
              Monthly Requests
              <Tooltip
                label="Monthly requests help"
                content="Total API calls sent per month for this workload (1 to 1,000,000,000)."
              />
            </label>
            <input
              id="workload-requests"
              type="number"
              min={1}
              value={draft.requestsPerMonth || ''}
              onChange={(e) => updateField('requestsPerMonth', Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.requestsPerMonth && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.requestsPerMonth}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="workload-input-tokens"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
            >
              Avg Input Tokens
              <Tooltip
                label="Input tokens help"
                content="Average prompt tokens per call including system instructions, context, and user input (~750 words ≈ 1,000 tokens)."
              />
            </label>
            <input
              id="workload-input-tokens"
              type="number"
              min={1}
              value={draft.avgInputTokens || ''}
              onChange={(e) => updateField('avgInputTokens', Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.avgInputTokens && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.avgInputTokens}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="workload-output-tokens"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
            >
              Avg Output Tokens
              <Tooltip
                label="Output tokens help"
                content="Average generated response tokens per call. Output tokens typically cost 3x–8x more than input tokens."
              />
            </label>
            <input
              id="workload-output-tokens"
              type="number"
              min={1}
              value={draft.avgOutputTokens || ''}
              onChange={(e) => updateField('avgOutputTokens', Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.avgOutputTokens && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.avgOutputTokens}
              </p>
            )}
          </div>
        </div>

        {/* Task Type */}
        <div>
          <label
            htmlFor="workload-task-type"
            className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
          >
            Task Type
            <Tooltip
              label="Task type help"
              content="Used by capability gates so complex agentic or code generation workloads are never downgraded to unsuitable tiny models."
            />
          </label>
          <select
            id="workload-task-type"
            value={draft.taskType}
            onChange={(e) => updateField('taskType', e.target.value as TaskType)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {TASK_TYPES.map((task) => (
              <option key={task} value={task}>
                {TASK_TYPE_LABELS[task]}
              </option>
            ))}
          </select>
        </div>

        {/* Quality Requirement */}
        <div>
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Quality Requirement
            <Tooltip
              label="Quality requirement help"
              content="Controls how aggressively the optimizer recommends lower-cost models while respecting task capability."
            />
          </span>
          <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {QUALITY_OPTIONS.map((opt) => {
              const active = draft.qualityRequirement === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => updateField('qualityRequirement', opt.value)}
                  className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600 dark:border-indigo-400 dark:bg-indigo-950/40 dark:ring-indigo-400'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-slate-700'
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{opt.label}</p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{opt.hint}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Repeated Prefix % & Batch % */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="workload-prefix-pct"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
              >
                Repeated Prompt Prefix %
                <Tooltip
                  label="Prompt caching help"
                  content="Percentage of input tokens shared across requests (system prompt, tool definitions, static RAG instructions). Eligible for provider prompt caching when prefix >= minimum token threshold."
                />
              </label>
              <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                {draft.repeatedPrefixPct}%
              </span>
            </div>
            <input
              id="workload-prefix-pct"
              type="range"
              min={0}
              max={100}
              value={draft.repeatedPrefixPct}
              onChange={(e) => updateField('repeatedPrefixPct', Number(e.target.value))}
              className="mt-2.5 w-full accent-indigo-600 cursor-pointer"
            />
            {errors.repeatedPrefixPct && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.repeatedPrefixPct}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="workload-batch-pct"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
              >
                Batch-Eligible Requests %
                <Tooltip
                  label="Batch pricing help"
                  content="Percentage of requests that are non-interactive (nightly classification, evals, bulk summaries) and can tolerate async batch completion (usually 50% cheaper)."
                />
              </label>
              <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                {draft.batchablePct}%
              </span>
            </div>
            <input
              id="workload-batch-pct"
              type="range"
              min={0}
              max={100}
              value={draft.batchablePct}
              onChange={(e) => updateField('batchablePct', Number(e.target.value))}
              className="mt-2.5 w-full accent-indigo-600 cursor-pointer"
            />
            {errors.batchablePct && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.batchablePct}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit">
            <Save className="h-4 w-4" aria-hidden="true" />
            {initialWorkload ? 'Save Changes' : 'Save Workload'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
