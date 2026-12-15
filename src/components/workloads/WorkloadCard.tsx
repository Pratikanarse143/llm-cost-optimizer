import { Copy, Pencil, Trash2 } from 'lucide-react';
import {
  getModelById,
  PROVIDER_LABELS,
  QUALITY_LABELS,
  TASK_TYPE_LABELS,
} from '../../lib/models';
import type { WorkloadLine } from '../../lib/types';
import { Card } from '../ui/Card';

interface WorkloadCardProps {
  workload: WorkloadLine;
  onEdit: (workload: WorkloadLine) => void;
  onDuplicate: (id: string) => void;
  onRemove: (id: string) => void;
}

const TIER_LABEL: Record<string, string> = {
  flagship: 'Flagship',
  mid: 'Mid-Tier',
  smallest: 'Small',
};

export function WorkloadCard({ workload, onEdit, onDuplicate, onRemove }: WorkloadCardProps) {
  const model = getModelById(workload.modelId);
  const inputCost =
    (workload.requestsPerMonth * workload.avgInputTokens * model.inputPer1M) / 1_000_000;
  const outputCost =
    (workload.requestsPerMonth * workload.avgOutputTokens * model.outputPer1M) / 1_000_000;
  const baselineMonthlyUsd = inputCost + outputCost;

  return (
    <Card className="p-5 transition-colors hover:border-slate-300 dark:hover:border-slate-700">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
              {workload.label}
            </h3>
            <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {PROVIDER_LABELS[workload.provider]} &middot; {model.name} ({TIER_LABEL[model.tier]})
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 pt-1 text-xs sm:grid-cols-3 lg:grid-cols-5">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Requests / mo</dt>
              <dd className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {workload.requestsPerMonth.toLocaleString('en-US')}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Avg In / Out Tokens</dt>
              <dd className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {workload.avgInputTokens.toLocaleString('en-US')} /{' '}
                {workload.avgOutputTokens.toLocaleString('en-US')}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Task Type</dt>
              <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                {TASK_TYPE_LABELS[workload.taskType]}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Quality Gate</dt>
              <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                {QUALITY_LABELS[workload.qualityRequirement]}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Prefix Cache / Batch</dt>
              <dd className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {workload.repeatedPrefixPct}% / {workload.batchablePct}%
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex shrink-0 flex-row items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0 dark:border-slate-800">
          <div className="text-left sm:text-right">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Current Est. Spend
            </p>
            <p className="font-mono text-lg font-bold text-slate-950 dark:text-white tabular-nums">
              ${baselineMonthlyUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">/mo</span>
            </p>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(workload)}
              aria-label={`Edit ${workload.label}`}
              title="Edit workload"
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-400 cursor-pointer"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onDuplicate(workload.id)}
              aria-label={`Duplicate ${workload.label}`}
              title="Duplicate workload"
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onRemove(workload.id)}
              aria-label={`Remove ${workload.label}`}
              title="Remove workload"
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
}
