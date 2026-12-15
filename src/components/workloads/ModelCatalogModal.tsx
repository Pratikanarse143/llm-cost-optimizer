import { useEffect, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { MODELS, PROVIDER_LABELS } from '../../lib/models';
import type { ProviderId } from '../../lib/types';
import { listBackendModels, type BackendModelPricing } from '../../services/api';
import { Button } from '../ui/Button';

interface ModelCatalogModalProps {
  open: boolean;
  onClose: () => void;
}

interface CatalogRow {
  modelId: string;
  providerName: string;
  providerKey: string;
  displayName: string;
  tier: string;
  inputPer1M: number;
  outputPer1M: number;
  cacheReadPer1M: number | null;
  supportsBatch: boolean;
  sourceUrl: string;
}

const PROVIDER_FILTERS: { key: 'all' | ProviderId; label: string }[] = [
  { key: 'all', label: 'All Providers' },
  { key: 'openai', label: 'OpenAI' },
  { key: 'anthropic', label: 'Anthropic' },
  { key: 'google', label: 'Google Gemini' },
  { key: 'mistral', label: 'Mistral' },
  { key: 'deepseek', label: 'DeepSeek' },
  { key: 'groq', label: 'Groq' },
];

export function ModelCatalogModal({ open, onClose }: ModelCatalogModalProps) {
  const [filter, setFilter] = useState<'all' | ProviderId>('all');
  const [rows, setRows] = useState<CatalogRow[]>(() =>
    MODELS.map((m) => ({
      modelId: m.id,
      providerName: m.providerName,
      providerKey: m.provider,
      displayName: m.name,
      tier: m.tier.toUpperCase(),
      inputPer1M: m.inputPer1M,
      outputPer1M: m.outputPer1M,
      cacheReadPer1M: m.caching.supported ? m.caching.readPer1M : null,
      supportsBatch: m.batchDiscount > 0,
      sourceUrl: m.pricingUrl,
    })),
  );

  useEffect(() => {
    if (!open) {
      return;
    }
    let cancelled = false;
    listBackendModels()
      .then((apiModels: BackendModelPricing[]) => {
        if (cancelled || !Array.isArray(apiModels) || apiModels.length === 0) {
          return;
        }
        setRows(
          apiModels.map((m) => ({
            modelId: m.modelId,
            providerName: m.provider,
            providerKey: m.provider.toLowerCase().includes('google')
              ? 'google'
              : m.provider.toLowerCase(),
            displayName: m.displayName,
            tier: m.tier,
            inputPer1M: Number(m.inputPricePerMillion),
            outputPer1M: Number(m.outputPricePerMillion),
            cacheReadPer1M: m.cacheReadPerMillion != null ? Number(m.cacheReadPerMillion) : null,
            supportsBatch: m.supportsBatch,
            sourceUrl: m.sourceUrl,
          })),
        );
      })
      .catch(() => {
        // Keep bundled reference catalog when backend is unavailable
      });

    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open) {
    return null;
  }

  const filtered =
    filter === 'all'
      ? rows
      : rows.filter(
          (r) =>
            r.providerKey === filter ||
            r.providerName.toLowerCase().includes(PROVIDER_LABELS[filter].toLowerCase().split(' ')[0]!),
        );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="catalog-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 id="catalog-modal-title" className="font-display text-lg font-bold text-slate-950 dark:text-white">
              Verified Model Pricing Catalog (Per 1M Tokens)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Verified provider rates traceable to official pricing documentation.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close model catalog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-slate-200 bg-slate-50 px-6 py-3 dark:border-slate-800 dark:bg-slate-950/50">
          {PROVIDER_FILTERS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                filter === item.key
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-auto px-6 py-4">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="pb-2.5 font-semibold">Provider / Model</th>
                <th className="pb-2.5 font-semibold">Tier</th>
                <th className="pb-2.5 text-right font-semibold">Input / 1M</th>
                <th className="pb-2.5 text-right font-semibold">Output / 1M</th>
                <th className="pb-2.5 text-right font-semibold">Cache Read</th>
                <th className="pb-2.5 text-center font-semibold">Batch</th>
                <th className="pb-2.5 text-right font-semibold">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map((row) => (
                <tr key={row.modelId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-slate-900 dark:text-white">{row.displayName}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {row.providerName} &middot; <span className="font-mono">{row.modelId}</span>
                    </p>
                  </td>
                  <td className="py-3 pr-3 font-mono text-[11px] uppercase text-slate-600 dark:text-slate-300">
                    {row.tier}
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    ${row.inputPer1M.toFixed(2)}
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    ${row.outputPer1M.toFixed(2)}
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {row.cacheReadPer1M != null ? `$${row.cacheReadPer1M.toFixed(3)}` : '—'}
                  </td>
                  <td className="py-3 text-center font-mono text-slate-600 dark:text-slate-300">
                    {row.supportsBatch ? 'Yes' : 'No'}
                  </td>
                  <td className="py-3 text-right">
                    <a
                      href={row.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                    >
                      Docs
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end border-t border-slate-200 px-6 py-3 dark:border-slate-800">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
