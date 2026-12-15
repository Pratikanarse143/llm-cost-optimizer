import React, { useState } from 'react';
import axios from 'axios';
import { AlertCircle, CheckCircle2, Sparkles, Wand2, X } from 'lucide-react';
import {
  getModelById,
  PROVIDER_LABELS,
  QUALITY_LABELS,
  TASK_TYPE_LABELS,
} from '../../lib/models';
import type { WorkloadLine } from '../../lib/types';
import { fromExtractedWorkload, parseAiIntake } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Skeleton } from '../ui/Skeleton';

interface AiIntakePanelProps {
  onConfirmExtracted: (workloads: WorkloadLine[]) => void;
  onFallbackToManual: () => void;
}

const EXAMPLE_PROMPT =
  'We use GPT-4-class models for 40,000 customer support conversations monthly. Each request has a long system prompt, and we also run a nightly ticket classification job of 180,000 tickets.';

export function AiIntakePanel({
  onConfirmExtracted,
  onFallbackToManual,
}: AiIntakePanelProps) {
  const { showToast } = useToast();
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<WorkloadLine[] | null>(null);

  const handleExtract = async (event: React.FormEvent) => {
    event.preventDefault();
    if (description.trim().length < 10) {
      setErrorBanner('Please enter at least 10 characters describing your AI API usage.');
      return;
    }

    setLoading(true);
    setErrorBanner(null);
    setPendingConfirm(null);

    try {
      const response = await parseAiIntake(description.trim());
      const mapped = response.workloads.map((w, idx) => fromExtractedWorkload(w, idx));
      setPendingConfirm(mapped);
      showToast({
        variant: 'info',
        title: 'Review AI-extracted workloads',
        description:
          'Verify inferred defaults below and click Confirm before running cost calculations.',
      });
    } catch (err) {
      let message =
        'AI intake is unavailable or timed out. Use the manual workload form below.';
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        if (err.response?.data?.message) {
          message = String(err.response.data.message);
        } else if (!err.response || status === 500 || status === 502 || status === 504) {
          message =
            'AI workload extraction is currently unavailable. Click Open Manual Form to enter your workloads directly.';
        }
      }
      setErrorBanner(message);
      showToast({
        variant: 'warning',
        title: 'Use manual workload form',
        description: 'Enter your workloads using the manual form below.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmAll = () => {
    if (!pendingConfirm || pendingConfirm.length === 0) {
      return;
    }
    onConfirmExtracted(pendingConfirm);
    setPendingConfirm(null);
    setDescription('');
  };

  const handleRemovePending = (id: string) => {
    setPendingConfirm((prev) => {
      if (!prev) return null;
      const next = prev.filter((item) => item.id !== id);
      return next.length > 0 ? next : null;
    });
  };

  return (
    <Card className="p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
              Plain-English AI Workload Intake
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              Describe your AI stack in plain English. Gemini extracts structured JSON for your
              confirmation &mdash; calculations never run before you confirm.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDescription(EXAMPLE_PROMPT)}
          className="text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 cursor-pointer self-start sm:self-center whitespace-nowrap"
        >
          Fill example description
        </button>
      </div>

      <form onSubmit={handleExtract} className="mt-4 space-y-3">
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Example: We run 40,000 GPT-4 support chats/mo with a long system prompt, plus a nightly 200k ticket classification job..."
          className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Powered by Google Gemini &mdash; extracts structured parameters for your confirmation
          </p>
          <Button type="submit" size="sm" loading={loading}>
            <Wand2 className="h-4 w-4" aria-hidden="true" />
            Extract Workloads with AI
          </Button>
        </div>
      </form>

      {loading && (
        <div className="mt-4 space-y-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-16 w-full" />
        </div>
      )}

      {errorBanner && (
        <div
          role="alert"
          className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/30 dark:text-amber-200 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <p className="leading-relaxed">{errorBanner}</p>
          </div>
          <Button variant="outline" size="sm" onClick={onFallbackToManual}>
            Open Manual Form
          </Button>
        </div>
      )}

      {pendingConfirm && (
        <div className="mt-5 space-y-4 border-t border-slate-200 pt-5 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white">
                Confirm Extracted Workloads ({pendingConfirm.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Review any AI-inferred assumptions before adding to your workspace. You can edit
                every field afterwards.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setPendingConfirm(null)}>
                Discard
              </Button>
              <Button size="sm" onClick={handleConfirmAll}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Confirm &amp; Add to Audit
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            {pendingConfirm.map((item) => {
              const model = getModelById(item.modelId);
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 dark:border-indigo-500/30 dark:bg-indigo-950/20"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-950 dark:text-white">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                        {PROVIDER_LABELS[item.provider]} &middot; {model.name} &middot;{' '}
                        {TASK_TYPE_LABELS[item.taskType]} &middot;{' '}
                        {QUALITY_LABELS[item.qualityRequirement]}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemovePending(item.id)}
                      aria-label={`Remove extracted ${item.label}`}
                      className="rounded-md p-1 text-slate-400 hover:bg-white hover:text-slate-700 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                    <span>Requests: {item.requestsPerMonth.toLocaleString('en-US')}/mo</span>
                    <span>In/Out Tokens: {item.avgInputTokens}/{item.avgOutputTokens}</span>
                    <span>Prefix: {item.repeatedPrefixPct}%</span>
                    <span>Batch: {item.batchablePct}%</span>
                  </div>

                  {(item.inferredFields?.length || item.inferenceNote) && (
                    <p className="mt-2 text-xs text-indigo-700 dark:text-indigo-300">
                      <strong>Inferred:</strong>{' '}
                      {item.inferredFields?.join(', ') || 'defaults'}{' '}
                      {item.inferenceNote ? `— ${item.inferenceNote}` : ''}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
}
