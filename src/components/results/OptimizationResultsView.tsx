import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  ExternalLink,
  FileDown,
  Mail,
  Printer,
  Send,
  ShieldCheck,
} from 'lucide-react';
import {
  emailOptimizationReport,
  type OptimizationReportData,
} from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExecutivePdfModal } from './ExecutivePdfModal';
import { WaterfallChart } from './WaterfallChart';

interface OptimizationResultsViewProps {
  report: OptimizationReportData;
  readOnly?: boolean;
}

function fmtUsd(amount: number): string {
  return amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function OptimizationResultsView({
  report,
  readOnly = false,
}: OptimizationResultsViewProps) {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [pdfModalOpen, setPdfModalOpen] = useState(false);

  const sharePath = report.shareToken ? `/reports/${report.shareToken}` : null;
  const fullShareUrl =
    sharePath && typeof window !== 'undefined' ? `${window.location.origin}${sharePath}` : null;

  const handleCopyShareLink = async () => {
    if (!fullShareUrl) return;
    try {
      await navigator.clipboard.writeText(fullShareUrl);
      setCopiedLink(true);
      showToast({
        variant: 'success',
        title: 'Shareable link copied',
        description: 'Public report links strip email and company details.',
      });
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      showToast({
        variant: 'info',
        title: 'Copy URL manually',
        description: fullShareUrl,
      });
    }
  };

  const handleSendEmail = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!report.shareToken) return;
    if (!email.trim()) {
      showToast({
        variant: 'warning',
        title: 'Email required',
        description: 'Enter a valid email address to save and send this report.',
      });
      return;
    }

    setSendingEmail(true);
    try {
      const res = await emailOptimizationReport(
        report.shareToken,
        email.trim(),
        companyName.trim() || undefined,
      );
      showToast({
        variant: res.sent ? 'success' : 'info',
        title: res.sent ? 'Report emailed' : 'Lead saved with report',
        description: res.message,
      });
      setEmail('');
      setCompanyName('');
    } catch {
      showToast({
        variant: 'error',
        title: 'Email request failed',
        description: 'Unable to send email right now. Verify the address or copy the shareable link below.',
      });
    } finally {
      setSendingEmail(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Executive Export Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div>
          <p className="text-sm font-semibold text-slate-950 dark:text-white">
            Executive Stakeholder Brief
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Download a formatted PDF summary with KPIs, 5-lever savings, and workload roadmap.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print
          </Button>
          <Button size="sm" onClick={() => setPdfModalOpen(true)}>
            <FileDown className="h-4 w-4" aria-hidden="true" />
            Download Executive PDF
          </Button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Current Monthly Spend
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-950 dark:text-white tabular-nums">
            ${fmtUsd(report.currentMonthlyUsd)}
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Self-Serve Optimized
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
            ${fmtUsd(report.selfServeMonthlyUsd)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Saves ${fmtUsd(report.selfServeMonthlySavingsUsd)}/mo before committed discount
          </p>
        </Card>

        <Card className="border-emerald-200/80 bg-emerald-50/40 p-5 dark:border-emerald-500/30 dark:bg-emerald-950/20">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
            Final Spend (Incl. 20% Committed*)
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
            ${fmtUsd(report.optimizedMonthlyUsd)}
          </p>
          <p className="mt-1 font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
            -{report.savingsPct}% total reduction
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Projected Annual Savings
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-950 dark:text-white tabular-nums">
            ${fmtUsd(report.annualSavingsUsd)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            ${fmtUsd(report.monthlySavingsUsd)}/mo saved
          </p>
        </Card>
      </div>

      {/* Waterfall + Lever Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7">
          <div className="mb-4">
            <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
              5-Lever Optimization Waterfall
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Strict sequential savings without double-counting
            </p>
          </div>

          <WaterfallChart report={report} />

          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            * {report.committedAssumptionLabel}
          </p>
        </Card>

        <Card className="p-6 lg:col-span-5">
          <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
            Monthly Savings by Lever
          </h2>
          <dl className="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-800">
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-600 dark:text-slate-300">A. Model Downgrade</dt>
              <dd className="font-mono font-semibold text-slate-950 dark:text-white tabular-nums">
                -${fmtUsd(report.downgradeSavingsUsd)}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-600 dark:text-slate-300">B. Prompt Caching</dt>
              <dd className="font-mono font-semibold text-slate-950 dark:text-white tabular-nums">
                -${fmtUsd(report.cachingSavingsUsd)}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-600 dark:text-slate-300">C. Batch Pricing</dt>
              <dd className="font-mono font-semibold text-slate-950 dark:text-white tabular-nums">
                -${fmtUsd(report.batchSavingsUsd)}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-600 dark:text-slate-300">D. Intelligent Routing</dt>
              <dd className="font-mono font-semibold text-slate-950 dark:text-white tabular-nums">
                -${fmtUsd(report.routingSavingsUsd)}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-600 dark:text-slate-300">
                E. Committed Capacity (20% Assumed)
              </dt>
              <dd className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                -${fmtUsd(report.committedSavingsUsd)}
              </dd>
            </div>
          </dl>
        </Card>
      </div>

      {/* Per-Workload Breakdown */}
      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
          Workload-Level Recommendations
        </h2>
        {report.workloads.map((line, index) => (
          <Card key={`${line.workloadName}-${index}`} className="p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  {line.workloadName}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {line.currentProvider} ({line.currentModelName}) &rarr;{' '}
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                    {line.recommendedProvider} ({line.recommendedModelName})
                  </span>
                </p>
              </div>
              <div className="flex items-baseline gap-3 font-mono tabular-nums">
                <span className="text-sm text-slate-400 line-through">
                  ${fmtUsd(line.currentMonthlyUsd)}
                </span>
                <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  ${fmtUsd(line.optimizedMonthlyUsd)}/mo
                </span>
              </div>
            </div>

            <p className="mt-3 text-sm text-slate-700 dark:text-slate-300">{line.reasonSummary}</p>

            <div className="mt-4 grid grid-cols-1 gap-3 text-xs text-slate-600 dark:text-slate-400 sm:grid-cols-3">
              {line.cachingNote && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                  <p className="font-semibold text-slate-900 dark:text-slate-200">
                    Prompt Caching (-${fmtUsd(line.cachingSavingsUsd)})
                  </p>
                  <p className="mt-1">{line.cachingNote}</p>
                </div>
              )}
              {line.batchNote && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                  <p className="font-semibold text-slate-900 dark:text-slate-200">
                    Batch Processing (-${fmtUsd(line.batchSavingsUsd)})
                  </p>
                  <p className="mt-1">{line.batchNote}</p>
                </div>
              )}
              {line.routingReason && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                  <p className="font-semibold text-slate-900 dark:text-slate-200">
                    Intelligent Routing (-${fmtUsd(line.routingSavingsUsd)})
                  </p>
                  <p className="mt-1">{line.routingReason}</p>
                </div>
              )}
            </div>

            {line.topThreeOptions && line.topThreeOptions.length > 0 && (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <th className="pb-2 font-semibold">Top Eligible Model</th>
                      <th className="pb-2 font-semibold">Capability</th>
                      <th className="pb-2 text-right font-semibold">Raw Cost / mo</th>
                      <th className="pb-2 pl-4 font-semibold">Trade-Off Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {line.topThreeOptions.map((opt) => (
                      <tr key={opt.modelId}>
                        <td className="py-2 font-medium text-slate-900 dark:text-slate-100">
                          {opt.provider} &middot; {opt.modelName}
                        </td>
                        <td className="py-2 font-mono uppercase text-slate-600 dark:text-slate-300">
                          {opt.capabilityForTask}
                        </td>
                        <td className="py-2 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                          ${fmtUsd(opt.rawMonthlyCostUsd)}
                        </td>
                        <td className="py-2 pl-4 text-slate-600 dark:text-slate-400">
                          {opt.tradeOffNote}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Save via Email & Shareable Public URL */}
      {!readOnly && report.shareToken && sharePath && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                Shareable Public Report URL
              </h2>
            </div>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
              Anyone with this link can view the financial audit. Lead email and company details are
              strictly stripped from public report responses.
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                readOnly
                value={fullShareUrl || sharePath}
                aria-label="Shareable public report URL"
                className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              />
              <Button variant="outline" size="sm" onClick={() => void handleCopyShareLink()}>
                {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copiedLink ? 'Copied' : 'Copy Link'}
              </Button>
              <Link to={sharePath}>
                <Button size="sm">
                  Open Report
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-2.5">
              <Mail className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                Save &amp; Email Report
              </h2>
            </div>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
              Receive a formatted summary and permanent audit link in your inbox.
            </p>
            <form onSubmit={handleSendEmail} className="mt-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="email"
                  required
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                <input
                  type="text"
                  placeholder="Company name (optional)"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <Button type="submit" size="sm" loading={sendingEmail}>
                <Send className="h-4 w-4" aria-hidden="true" />
                Email Optimization Report
              </Button>
            </form>
          </Card>
        </div>
      )}

      <ExecutivePdfModal
        open={pdfModalOpen}
        report={report}
        shareUrl={fullShareUrl}
        onClose={() => setPdfModalOpen(false)}
      />
    </div>
  );
}
