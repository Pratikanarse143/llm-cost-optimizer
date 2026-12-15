import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { OptimizationReportData, WorkloadBreakdownDto } from '../services/api';

export interface ExecutivePdfOptions {
  preparedFor?: string;
  executiveNotes?: string;
  shareUrl?: string | null;
  download?: boolean;
}

export interface ExecutiveLeverRow {
  code: 'A' | 'B' | 'C' | 'D' | 'E';
  label: string;
  savingsUsd: number;
  shareOfSavingsPct: number;
  executionType: 'Self-Serve' | 'Assumed Contract';
}

export interface ExecutiveWorkloadRow {
  workloadName: string;
  volumeLabel: string;
  migrationLabel: string;
  currentMonthlyUsd: number;
  optimizedMonthlyUsd: number;
  monthlySavingsUsd: number;
  rationale: string;
}

export interface ExecutiveSummaryModel {
  filename: string;
  generatedDateLabel: string;
  auditTitle: string;
  preparedFor: string | null;
  executiveNotes: string | null;
  shareUrl: string | null;
  tierBadgeLabel: string;
  executiveNarrative: string;
  levers: ExecutiveLeverRow[];
  workloads: ExecutiveWorkloadRow[];
}

export interface GeneratedPdfResult {
  filename: string;
  pageCount: number;
  model: ExecutiveSummaryModel;
}

function fmtUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function fmtInt(value: number): string {
  return value.toLocaleString('en-US');
}

function sanitizeFilenameSlug(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return slug || 'llm-cost-audit';
}

function resolveTierLabel(tierClassification: string): string {
  switch (tierClassification.toUpperCase()) {
    case 'HIGH_SAVINGS':
      return 'High-Impact Savings Opportunity';
    case 'ALREADY_EFFICIENT':
      return 'Already Cost-Efficient';
    default:
      return 'Standard Optimization Opportunity';
  }
}

export function buildExecutiveSummaryModel(
  report: OptimizationReportData,
  options: ExecutivePdfOptions = {},
): ExecutiveSummaryModel {
  const parsedDate = report.createdAt ? new Date(report.createdAt) : new Date();
  const safeDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;
  const isoDate = safeDate.toISOString().slice(0, 10);
  const generatedDateLabel = safeDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const auditTitle = report.title?.trim() || 'LLM Cost Optimization Audit';
  const preparedFor = options.preparedFor?.trim() || null;
  const executiveNotes = options.executiveNotes?.trim() || null;
  const shareUrl = options.shareUrl?.trim() || null;

  const totalSavings = Math.max(0, report.monthlySavingsUsd);
  const pctOfSavings = (value: number): number =>
    totalSavings > 0 ? Number(((value / totalSavings) * 100).toFixed(1)) : 0;

  const levers: ExecutiveLeverRow[] = [
    {
      code: 'A',
      label: 'Model Downgrade',
      savingsUsd: report.downgradeSavingsUsd,
      shareOfSavingsPct: pctOfSavings(report.downgradeSavingsUsd),
      executionType: 'Self-Serve',
    },
    {
      code: 'B',
      label: 'Prompt Caching',
      savingsUsd: report.cachingSavingsUsd,
      shareOfSavingsPct: pctOfSavings(report.cachingSavingsUsd),
      executionType: 'Self-Serve',
    },
    {
      code: 'C',
      label: 'Batch Pricing',
      savingsUsd: report.batchSavingsUsd,
      shareOfSavingsPct: pctOfSavings(report.batchSavingsUsd),
      executionType: 'Self-Serve',
    },
    {
      code: 'D',
      label: 'Intelligent Routing',
      savingsUsd: report.routingSavingsUsd,
      shareOfSavingsPct: pctOfSavings(report.routingSavingsUsd),
      executionType: 'Self-Serve',
    },
    {
      code: 'E',
      label: 'Committed Capacity (20% Assumed*)',
      savingsUsd: report.committedSavingsUsd,
      shareOfSavingsPct: pctOfSavings(report.committedSavingsUsd),
      executionType: 'Assumed Contract',
    },
  ];

  const topLever = [...levers].sort((a, b) => b.savingsUsd - a.savingsUsd)[0];

  const workloads: ExecutiveWorkloadRow[] = [...report.workloads]
    .map((w: WorkloadBreakdownDto) => {
      const savings = Math.max(0, w.currentMonthlyUsd - w.optimizedMonthlyUsd);
      return {
        workloadName: w.workloadName,
        volumeLabel: `${fmtInt(w.requestsPerMonth)} req/mo`,
        migrationLabel:
          w.currentModelId === w.recommendedModelId
            ? `${w.currentProvider} · ${w.currentModelName} (Retain)`
            : `${w.currentModelName} -> ${w.recommendedModelName}`,
        currentMonthlyUsd: w.currentMonthlyUsd,
        optimizedMonthlyUsd: w.optimizedMonthlyUsd,
        monthlySavingsUsd: Number(savings.toFixed(2)),
        rationale: w.reasonSummary,
      };
    })
    .sort((a, b) => b.monthlySavingsUsd - a.monthlySavingsUsd);

  const selfServePct =
    report.currentMonthlyUsd > 0
      ? ((report.selfServeMonthlySavingsUsd / report.currentMonthlyUsd) * 100).toFixed(1)
      : '0.0';

  const topLeverSentence =
    topLever && topLever.savingsUsd > 0
      ? `The largest single savings driver is ${topLever.label} (${fmtUsd(topLever.savingsUsd)}/mo, ${topLever.shareOfSavingsPct}% of total savings).`
      : 'Your current model allocation is already near optimal pricing for the selected quality tiers.';

  const executiveNarrative =
    `Across ${workloads.length} production workload${workloads.length === 1 ? '' : 's'}, ` +
    `current spend of ${fmtUsd(report.currentMonthlyUsd)}/mo can be reduced to ` +
    `${fmtUsd(report.optimizedMonthlyUsd)}/mo (-${report.savingsPct}%), projecting ` +
    `${fmtUsd(report.annualSavingsUsd)} in annual savings. ` +
    `Immediate self-serve optimizations capture ${fmtUsd(report.selfServeMonthlySavingsUsd)}/mo (${selfServePct}% reduction) ` +
    `without volume commitments. ${topLeverSentence}`;

  const slug = sanitizeFilenameSlug(preparedFor || auditTitle);

  return {
    filename: `${slug}-executive-summary-${isoDate}.pdf`,
    generatedDateLabel,
    auditTitle,
    preparedFor,
    executiveNotes,
    shareUrl,
    tierBadgeLabel: resolveTierLabel(report.tierClassification),
    executiveNarrative,
    levers,
    workloads,
  };
}

export function generateExecutivePdf(
  report: OptimizationReportData,
  options: ExecutivePdfOptions = {},
): GeneratedPdfResult {
  const model = buildExecutiveSummaryModel(report, options);
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  // Header Band
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(79, 70, 229); // Indigo 600
  doc.rect(0, 32.5, pageWidth, 1.5, 'F');

  doc.setTextColor(165, 180, 252);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('LLM COST OPTIMIZER  |  EXECUTIVE FINANCIAL SUMMARY', margin, 11);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text(model.auditTitle, margin, 20, { maxWidth: 118 });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  const rightX = pageWidth - margin;
  doc.text(`Generated: ${model.generatedDateLabel}`, rightX, 11, { align: 'right' });
  doc.text(model.tierBadgeLabel, rightX, 17, { align: 'right' });
  if (model.preparedFor) {
    doc.setTextColor(255, 255, 255);
    doc.text(`Prepared for: ${model.preparedFor}`, rightX, 23, { align: 'right' });
  }

  let cursorY = 42;

  // 4 Executive KPI Cards
  const cardGap = 3.5;
  const cardWidth = (contentWidth - cardGap * 3) / 4;
  const cardHeight = 23;

  const kpis = [
    {
      label: 'CURRENT SPEND',
      value: `${fmtUsd(report.currentMonthlyUsd)}/mo`,
      sub: `${model.workloads.length} workload${model.workloads.length === 1 ? '' : 's'}`,
      highlight: false,
    },
    {
      label: 'SELF-SERVE TARGET',
      value: `${fmtUsd(report.selfServeMonthlyUsd)}/mo`,
      sub: `Saves ${fmtUsd(report.selfServeMonthlySavingsUsd)}/mo`,
      highlight: false,
    },
    {
      label: 'FINAL TARGET (20%*)',
      value: `${fmtUsd(report.optimizedMonthlyUsd)}/mo`,
      sub: `-${report.savingsPct}% total reduction`,
      highlight: true,
    },
    {
      label: 'ANNUAL SAVINGS',
      value: `${fmtUsd(report.annualSavingsUsd)}/yr`,
      sub: `${fmtUsd(report.monthlySavingsUsd)}/mo saved`,
      highlight: false,
    },
  ];

  kpis.forEach((kpi, idx) => {
    const x = margin + idx * (cardWidth + cardGap);
    if (kpi.highlight) {
      doc.setFillColor(236, 253, 245); // Emerald 50
      doc.setDrawColor(16, 185, 129); // Emerald 500
    } else {
      doc.setFillColor(248, 250, 252); // Slate 50
      doc.setDrawColor(226, 232, 240); // Slate 200
    }
    doc.roundedRect(x, cursorY, cardWidth, cardHeight, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(kpi.highlight ? 4 : 100, kpi.highlight ? 120 : 116, kpi.highlight ? 87 : 139);
    doc.text(kpi.label, x + 3, cursorY + 6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(kpi.highlight ? 6 : 15, kpi.highlight ? 95 : 23, kpi.highlight ? 70 : 42);
    doc.text(kpi.value, x + 3, cursorY + 13.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(kpi.highlight ? 5 : 71, kpi.highlight ? 150 : 85, kpi.highlight ? 105 : 105);
    doc.text(kpi.sub, x + 3, cursorY + 19.5);
  });

  cursorY += cardHeight + 8;

  // Executive Narrative
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Executive Summary', margin, cursorY);
  cursorY += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const narrativeLines = doc.splitTextToSize(model.executiveNarrative, contentWidth) as string[];
  doc.text(narrativeLines, margin, cursorY);
  cursorY += narrativeLines.length * 4.5 + 3;

  if (model.executiveNotes) {
    const noteLines = doc.splitTextToSize(model.executiveNotes, contentWidth - 8) as string[];
    const noteBoxHeight = Math.max(13, noteLines.length * 4.3 + 8);
    doc.setFillColor(238, 242, 255); // Indigo 50
    doc.setDrawColor(199, 210, 254); // Indigo 200
    doc.roundedRect(margin, cursorY, contentWidth, noteBoxHeight, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(67, 56, 202);
    doc.text('STAKEHOLDER NOTES', margin + 4, cursorY + 5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(30, 41, 59);
    doc.text(noteLines, margin + 4, cursorY + 10);
    cursorY += noteBoxHeight + 6;
  } else {
    cursorY += 2;
  }

  // Section 1: 5-Lever Waterfall Breakdown
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('1. 5-Lever Cost Reduction Breakdown (Non-Overlapping)', margin, cursorY);
  cursorY += 3;

  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin },
    theme: 'striped',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontSize: 8.5,
      fontStyle: 'bold',
      cellPadding: 2.5,
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [30, 41, 59],
      cellPadding: 2.3,
    },
    footStyles: {
      fillColor: [236, 253, 245],
      textColor: [6, 95, 70],
      fontStyle: 'bold',
      fontSize: 8.5,
      cellPadding: 2.5,
    },
    columnStyles: {
      0: { cellWidth: 74 },
      1: { halign: 'right', cellWidth: 34 },
      2: { halign: 'right', cellWidth: 32 },
      3: { halign: 'left', cellWidth: 42 },
    },
    head: [['Optimization Lever', 'Monthly Savings', 'Share of Savings', 'Execution Path']],
    body: model.levers.map((lever) => [
      `${lever.code}. ${lever.label}`,
      `-${fmtUsd(lever.savingsUsd)}`,
      `${lever.shareOfSavingsPct.toFixed(1)}%`,
      lever.executionType,
    ]),
    foot: [
      [
        'Total Monthly Reduction',
        `-${fmtUsd(report.monthlySavingsUsd)}`,
        '100.0%',
        `${fmtUsd(report.annualSavingsUsd)}/yr projected`,
      ],
    ],
  });

  const docWithTable = doc as jsPDF & { lastAutoTable?: { finalY?: number } };
  cursorY = (docWithTable.lastAutoTable?.finalY ?? cursorY + 40) + 9;

  // Section 2: Per-Workload Roadmap
  if (cursorY > pageHeight - 55) {
    doc.addPage();
    cursorY = 18;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('2. Workload Migration & Optimization Roadmap', margin, cursorY);
  cursorY += 3;

  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin, bottom: 20 },
    theme: 'grid',
    showHead: 'everyPage',
    headStyles: {
      fillColor: [79, 70, 229],
      textColor: [255, 255, 255],
      fontSize: 8,
      fontStyle: 'bold',
      cellPadding: 2.3,
    },
    bodyStyles: {
      fontSize: 7.8,
      textColor: [30, 41, 59],
      cellPadding: 2.2,
      valign: 'top',
    },
    columnStyles: {
      0: { cellWidth: 34 },
      1: { cellWidth: 42 },
      2: { halign: 'right', cellWidth: 21 },
      3: { halign: 'right', cellWidth: 21 },
      4: { halign: 'right', cellWidth: 21 },
      5: { cellWidth: 43 },
    },
    head: [['Workload', 'Model Recommendation', 'Current', 'Optimized', 'Savings', 'Rationale']],
    body: model.workloads.map((w) => [
      `${w.workloadName}\n(${w.volumeLabel})`,
      w.migrationLabel,
      fmtUsd(w.currentMonthlyUsd),
      fmtUsd(w.optimizedMonthlyUsd),
      `-${fmtUsd(w.monthlySavingsUsd)}`,
      w.rationale,
    ]),
  });

  cursorY = (docWithTable.lastAutoTable?.finalY ?? cursorY + 40) + 8;

  // Section 3: Methodology, Assumptions & Governance
  const governanceHeight = model.shareUrl ? 34 : 27;
  if (cursorY + governanceHeight > pageHeight - 18) {
    doc.addPage();
    cursorY = 18;
  }

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, cursorY, contentWidth, governanceHeight, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Methodology & Financial Assumptions', margin + 4, cursorY + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(71, 85, 105);
  doc.text(
    '• Calculations apply deterministic BigDecimal pricing sequentially (Downgrade -> Caching -> Batch -> Routing -> Committed) with zero double-counting.',
    margin + 4,
    cursorY + 11,
    { maxWidth: contentWidth - 8 },
  );
  doc.text(
    `• * ${report.committedAssumptionLabel}`,
    margin + 4,
    cursorY + 18.5,
    { maxWidth: contentWidth - 8 },
  );
  if (model.shareUrl) {
    doc.setTextColor(67, 56, 202);
    doc.text(
      `• Sanitized Public Report URL (contact details excluded): ${model.shareUrl}`,
      margin + 4,
      cursorY + 26,
      { maxWidth: contentWidth - 8 },
    );
  }

  // Page Footers
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i += 1) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'LLM Cost Optimizer  •  Executive Financial Summary  •  Sanitized Share-Safe Edition',
      margin,
      pageHeight - 7.5,
    );
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin, pageHeight - 7.5, { align: 'right' });
  }

  if (options.download !== false) {
    doc.save(model.filename);
  }

  return {
    filename: model.filename,
    pageCount,
    model,
  };
}
