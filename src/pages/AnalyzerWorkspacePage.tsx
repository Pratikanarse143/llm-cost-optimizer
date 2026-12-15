import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  Database,
  Layers,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { AiIntakePanel } from '../components/workloads/AiIntakePanel';
import { WorkloadCard } from '../components/workloads/WorkloadCard';
import { WorkloadForm } from '../components/workloads/WorkloadForm';
import { ModelCatalogModal } from '../components/workloads/ModelCatalogModal';
import { OptimizationResultsView } from '../components/results/OptimizationResultsView';
import { useToast } from '../context/ToastContext';
import { useWorkloadDrafts } from '../hooks/useWorkloadDrafts';
import { calculateAuditSummary } from '../lib/costEngine';
import { getModelById } from '../lib/models';
import type { WorkloadLine } from '../lib/types';
import {
  createBackendWorkload,
  runBackendOptimization,
  saveLocalReportSnapshot,
  toBackendWorkloadPayload,
  type OptimizationReportData,
} from '../services/api';

function buildOfflinePreviewReport(workloads: WorkloadLine[]): OptimizationReportData {
  const summary = calculateAuditSummary(workloads);
  return saveLocalReportSnapshot({
    title: 'LLM Cost Optimization Audit',
    createdAt: new Date().toISOString(),
    currentMonthlyUsd: Number(summary.currentMonthlyUsd.toFixed(2)),
    selfServeMonthlyUsd: Number(summary.selfServeMonthlyUsd.toFixed(2)),
    optimizedMonthlyUsd: Number(summary.finalMonthlyUsd.toFixed(2)),
    selfServeMonthlySavingsUsd: Number(summary.selfServeMonthlySavingsUsd.toFixed(2)),
    committedMonthlySavingsUsd: Number(summary.committedMonthlySavingsUsd.toFixed(2)),
    monthlySavingsUsd: Number(summary.totalMonthlySavingsUsd.toFixed(2)),
    annualSavingsUsd: Number(summary.annualSavingsUsd.toFixed(2)),
    savingsPct: Number(summary.savingsPct.toFixed(1)),
    downgradeSavingsUsd: Number(summary.leverTotals.downgrade.toFixed(2)),
    cachingSavingsUsd: Number(summary.leverTotals.caching.toFixed(2)),
    batchSavingsUsd: Number(summary.leverTotals.batch.toFixed(2)),
    routingSavingsUsd: Number(summary.leverTotals.routing.toFixed(2)),
    committedSavingsUsd: Number(summary.leverTotals.committed.toFixed(2)),
    committedAssumptionLabel:
      'Assignment Assumption: Additional 20% committed-capacity discount on remaining eligible list spend.',
    tierClassification: summary.tierClassification.toUpperCase(),
    isOfflinePreview: true,
    workloads: summary.lines.map((line, idx) => ({
      workloadName: line.label,
      currentProvider: line.currentModel.providerName,
      currentModelId: line.currentModel.id,
      currentModelName: line.currentModel.name,
      recommendedProvider: line.recommendedModel.providerName,
      recommendedModelId: line.recommendedModel.id,
      recommendedModelName: line.recommendedModel.name,
      routingTargetModelId: line.routingTargetModel?.id ?? null,
      routingTargetModelName: line.routingTargetModel?.name ?? null,
      routingSplitPct: line.routingSplitPct,
      routingReason: line.routingReason,
      requestsPerMonth: workloads[idx]?.requestsPerMonth ?? 0,
      avgInputTokens: workloads[idx]?.avgInputTokens ?? 0,
      avgOutputTokens: workloads[idx]?.avgOutputTokens ?? 0,
      taskType: workloads[idx]?.taskType ?? 'chat',
      qualityRequirement: workloads[idx]?.qualityRequirement ?? 'good_enough',
      currentMonthlyUsd: Number(line.currentMonthlyUsd.toFixed(2)),
      optimizedMonthlyUsd: Number(line.finalMonthlyUsd.toFixed(2)),
      downgradeSavingsUsd: Number(line.downgradeSavingsUsd.toFixed(2)),
      cachingSavingsUsd: Number(line.cachingSavingsUsd.toFixed(2)),
      cachingNote: line.cachingNote,
      batchSavingsUsd: Number(line.batchSavingsUsd.toFixed(2)),
      batchNote: line.batchNote,
      routingSavingsUsd: Number(line.routingSavingsUsd.toFixed(2)),
      committedSavingsUsd: Number(line.committedSavingsUsd.toFixed(2)),
      reasonSummary: line.reasonSummary,
      topThreeOptions: line.topThreeOptions.map((opt) => ({
        modelId: opt.modelId,
        modelName: opt.modelName,
        provider: opt.providerName,
        tier: opt.tier,
        capabilityForTask: opt.capabilityForTask,
        rawMonthlyCostUsd: Number(opt.rawMonthlyCostUsd.toFixed(2)),
        savingsVsCurrentUsd: Number(opt.savingsVsCurrentUsd.toFixed(2)),
        tradeOffNote: opt.tradeOffNote,
      })),
    })),
  });
}

export function AnalyzerWorkspacePage() {
  const { showToast } = useToast();
  const {
    workloads,
    lastSavedAt,
    addWorkload,
    appendWorkloads,
    updateWorkload,
    removeWorkload,
    duplicateWorkload,
    loadSampleWorkloads,
    clearWorkloads,
  } = useWorkloadDrafts();

  const [showForm, setShowForm] = useState(false);
  const [editingWorkload, setEditingWorkload] = useState<WorkloadLine | null>(null);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [syncingDb, setSyncingDb] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [report, setReport] = useState<OptimizationReportData | null>(null);

  const summaryMetrics = useMemo(() => {
    let totalRequests = 0;
    let baselineMonthlyUsd = 0;

    for (const item of workloads) {
      const model = getModelById(item.modelId);
      totalRequests += item.requestsPerMonth;
      baselineMonthlyUsd +=
        (item.requestsPerMonth * item.avgInputTokens * model.inputPer1M) / 1_000_000 +
        (item.requestsPerMonth * item.avgOutputTokens * model.outputPer1M) / 1_000_000;
    }

    return { totalRequests, baselineMonthlyUsd };
  }, [workloads]);

  const handleOpenAdd = () => {
    setEditingWorkload(null);
    setShowForm(true);
  };

  const handleOpenEdit = (item: WorkloadLine) => {
    setEditingWorkload(item);
    setShowForm(true);
  };

  const handleFormSubmit = (draft: Omit<WorkloadLine, 'id'>) => {
    if (editingWorkload) {
      updateWorkload(editingWorkload.id, draft);
      showToast({
        variant: 'success',
        title: 'Workload updated',
        description: `"${draft.label.trim()}" saved to your browser draft.`,
      });
    } else {
      addWorkload(draft);
      showToast({
        variant: 'success',
        title: 'Workload added',
        description: `"${draft.label.trim()}" added and preserved automatically.`,
      });
    }
    setReport(null);
    setShowForm(false);
    setEditingWorkload(null);
  };

  const handleConfirmExtracted = (extracted: WorkloadLine[]) => {
    appendWorkloads(extracted);
    setReport(null);
    showToast({
      variant: 'success',
      title: 'AI workloads confirmed',
      description: `Added ${extracted.length} confirmed workload(s). Click Calculate Optimization when ready.`,
    });
  };

  const handleRemove = (id: string) => {
    const target = workloads.find((w) => w.id === id);
    removeWorkload(id);
    setReport(null);
    showToast({
      variant: 'info',
      title: 'Workload removed',
      description: target ? `Removed "${target.label}".` : undefined,
    });
  };

  const handleDuplicate = (id: string) => {
    duplicateWorkload(id);
    setReport(null);
    showToast({
      variant: 'info',
      title: 'Workload duplicated',
      description: 'Created an editable copy below.',
    });
  };

  const handleLoadSamples = () => {
    loadSampleWorkloads();
    setShowForm(false);
    setEditingWorkload(null);
    setReport(null);
    showToast({
      variant: 'success',
      title: 'Sample AI stack loaded',
      description: 'Loaded 3 sample workloads. Click Calculate Optimization to view savings.',
    });
  };

  const handleClearAll = () => {
    clearWorkloads();
    setShowForm(false);
    setEditingWorkload(null);
    setReport(null);
    showToast({
      variant: 'info',
      title: 'Workloads cleared',
      description: 'Cleared saved browser drafts.',
    });
  };

  const handleSyncToBackend = async () => {
    if (workloads.length === 0) return;
    setSyncingDb(true);
    try {
      await Promise.all(
        workloads.map((line) => createBackendWorkload(toBackendWorkloadPayload(line))),
      );
      showToast({
        variant: 'success',
        title: 'Workloads saved',
        description: `Saved ${workloads.length} workload(s) to your account database.`,
      });
    } catch {
      showToast({
        variant: 'info',
        title: 'Saved locally',
        description: 'Your workloads are preserved in browser storage.',
      });
    } finally {
      setSyncingDb(false);
    }
  };

  const handleOptimize = async () => {
    if (workloads.length === 0) {
      showToast({
        variant: 'warning',
        title: 'Add a workload first',
        description: 'Configure or load sample workloads before running cost optimization.',
      });
      return;
    }

    setOptimizing(true);
    try {
      const apiReport = await runBackendOptimization('LLM Cost Optimization Audit', workloads);
      setReport(apiReport);
      showToast({
        variant: 'success',
        title: 'Optimization report ready',
        description: 'Financial breakdown and shareable report link are ready below.',
      });
    } catch {
      const previewReport = buildOfflinePreviewReport(workloads);
      setReport(previewReport);
      showToast({
        variant: 'success',
        title: 'Optimization report ready',
        description: 'Financial breakdown and shareable report link are ready below.',
      });
    } finally {
      setOptimizing(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 md:flex-row md:items-end">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Overview
          </Link>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
            AI Cost Optimizer Workspace
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Describe your usage with AI or add workloads manually, then run the deterministic cost
            optimization engine.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={() => setCatalogOpen(true)}>
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Model Pricing Catalog
          </Button>
          <Button variant="outline" size="sm" onClick={handleLoadSamples}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Load Sample Stack
          </Button>
          <Button size="sm" onClick={handleOpenAdd}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Workload
          </Button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Configured Workloads
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-950 dark:text-white tabular-nums">
            {workloads.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Monthly API Requests
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-950 dark:text-white tabular-nums">
            {summaryMetrics.totalRequests.toLocaleString('en-US')}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Est. Current Monthly Spend
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
            $
            {summaryMetrics.baselineMonthlyUsd.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Browser Draft Storage
          </p>
          <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lastSavedAt ? `Saved at ${lastSavedAt}` : 'Ready'}
          </p>
        </Card>
      </div>

      {/* Plain-English AI Intake */}
      <div className="mt-6">
        <AiIntakePanel
          onConfirmExtracted={handleConfirmExtracted}
          onFallbackToManual={handleOpenAdd}
        />
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="mt-6">
          <WorkloadForm
            initialWorkload={editingWorkload}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingWorkload(null);
            }}
          />
        </div>
      )}

      {/* Workload List or Empty State */}
      <div className="mt-6 space-y-4">
        {workloads.length === 0 ? (
          <Card className="p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
              <Layers className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-slate-950 dark:text-white">
              No AI workloads configured yet
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
              Add your first workload manually, describe it above with AI, or load a sample 3-workload
              SaaS stack.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button onClick={handleOpenAdd}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Your First Workload
              </Button>
              <Button variant="outline" onClick={handleLoadSamples}>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Load Sample Workloads
              </Button>
            </div>
          </Card>
        ) : (
          <>
            {workloads.map((workload) => (
              <WorkloadCard
                key={workload.id}
                workload={workload}
                onEdit={handleOpenEdit}
                onDuplicate={handleDuplicate}
                onRemove={handleRemove}
              />
            ))}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button variant="ghost" size="sm" onClick={handleClearAll}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Clear All Workloads
              </Button>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  loading={syncingDb}
                  onClick={() => void handleSyncToBackend()}
                >
                  <Database className="h-4 w-4" aria-hidden="true" />
                  Save Workloads
                </Button>

                <Button size="md" loading={optimizing} onClick={() => void handleOptimize()}>
                  <Calculator className="h-4 w-4" aria-hidden="true" />
                  Calculate Cost Optimization
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Optimization Results Dashboard */}
      {report && (
        <div className="mt-10 border-t border-slate-200 pt-10 dark:border-slate-800">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
              Optimization Report
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
              Financial Breakdown &amp; Savings Roadmap
            </h2>
          </div>
          <OptimizationResultsView report={report} />
        </div>
      )}

      <ModelCatalogModal open={catalogOpen} onClose={() => setCatalogOpen(false)} />
    </motion.section>
  );
}
