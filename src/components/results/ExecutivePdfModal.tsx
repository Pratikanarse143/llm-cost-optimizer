import React, { useEffect, useState } from 'react';
import { CheckCircle2, FileDown, FileText, Printer, X } from 'lucide-react';
import { generateExecutivePdf } from '../../lib/executivePdfGenerator';
import type { OptimizationReportData } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Button } from '../ui/Button';

interface ExecutivePdfModalProps {
  open: boolean;
  report: OptimizationReportData;
  shareUrl: string | null;
  onClose: () => void;
}

export function ExecutivePdfModal({
  open,
  report,
  shareUrl,
  onClose,
}: ExecutivePdfModalProps) {
  const { showToast } = useToast();
  const [preparedFor, setPreparedFor] = useState('');
  const [executiveNotes, setExecutiveNotes] = useState('');
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const handleDownload = (event: React.FormEvent) => {
    event.preventDefault();
    setGenerating(true);
    try {
      const result = generateExecutivePdf(report, {
        preparedFor,
        executiveNotes,
        shareUrl,
      });
      showToast({
        variant: 'success',
        title: 'Executive PDF downloaded',
        description: `Saved ${result.filename} (${result.pageCount} page${result.pageCount === 1 ? '' : 's'}).`,
      });
      onClose();
    } catch {
      showToast({
        variant: 'error',
        title: 'PDF export failed',
        description: 'Could not generate the PDF file. Please try again.',
      });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="executive-pdf-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="executive-pdf-modal-title"
                className="font-display text-lg font-bold text-slate-950 dark:text-white"
              >
                Export Executive PDF Summary
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Download a board-ready financial report for leadership review.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close PDF export modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleDownload} className="space-y-4 px-6 py-5">
          <div>
            <label
              htmlFor="pdf-prepared-for"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Prepared For (Optional)
            </label>
            <input
              id="pdf-prepared-for"
              type="text"
              maxLength={80}
              value={preparedFor}
              onChange={(e) => setPreparedFor(e.target.value)}
              placeholder="e.g., Acme Engineering Leadership / CFO Review"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="pdf-executive-notes"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Executive Notes (Optional)
            </label>
            <textarea
              id="pdf-executive-notes"
              rows={3}
              maxLength={350}
              value={executiveNotes}
              onChange={(e) => setExecutiveNotes(e.target.value)}
              placeholder="Add context on target rollout timeline, Q2 budget targets, or engineering priorities..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Included in PDF Briefing
            </p>
            <ul className="mt-2 grid grid-cols-1 gap-1.5 text-xs text-slate-600 dark:text-slate-400 sm:grid-cols-2">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" aria-hidden="true" />
                4 Executive KPI Cards
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" aria-hidden="true" />
                5-Lever Savings Breakdown
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" aria-hidden="true" />
                Workload Migration Roadmap
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" aria-hidden="true" />
                Assumptions &amp; Governance
              </li>
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                onClose();
                window.print();
              }}
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Browser Print
            </Button>

            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" size="sm" loading={generating}>
                <FileDown className="h-4 w-4" aria-hidden="true" />
                Download PDF Summary
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
