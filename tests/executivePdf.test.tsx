// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { OptimizationResultsView } from '../src/components/results/OptimizationResultsView';
import { ThemeProvider } from '../src/context/ThemeContext';
import { ToastProvider } from '../src/context/ToastContext';
import * as pdfGenerator from '../src/lib/executivePdfGenerator';
import {
  buildExecutiveSummaryModel,
  generateExecutivePdf,
} from '../src/lib/executivePdfGenerator';
import type { OptimizationReportData } from '../src/services/api';

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});

function buildSampleReport(): OptimizationReportData {
  return {
    title: 'Q3 AI Infrastructure Audit',
    shareToken: 'abc123def456',
    createdAt: '2026-12-15T10:00:00.000Z',
    currentMonthlyUsd: 1200,
    selfServeMonthlyUsd: 420,
    optimizedMonthlyUsd: 336,
    selfServeMonthlySavingsUsd: 780,
    committedMonthlySavingsUsd: 84,
    monthlySavingsUsd: 864,
    annualSavingsUsd: 10368,
    savingsPct: 72,
    downgradeSavingsUsd: 600,
    cachingSavingsUsd: 90,
    batchSavingsUsd: 40,
    routingSavingsUsd: 50,
    committedSavingsUsd: 84,
    committedAssumptionLabel:
      'Assignment Assumption: Additional 20% committed-capacity discount on remaining eligible list spend.',
    tierClassification: 'HIGH_SAVINGS',
    workloads: [
      {
        workloadName: 'Nightly Batch Classifier',
        currentProvider: 'Anthropic',
        currentModelId: 'claude-sonnet-5.5',
        currentModelName: 'Claude Sonnet 5.5',
        recommendedProvider: 'Google',
        recommendedModelId: 'gemini-2.5-flash-lite',
        recommendedModelName: 'Gemini 2.5 Flash Lite',
        routingSplitPct: 0,
        requestsPerMonth: 200000,
        avgInputTokens: 600,
        avgOutputTokens: 80,
        taskType: 'CLASSIFICATION',
        qualityRequirement: 'CHEAPEST',
        currentMonthlyUsd: 300,
        optimizedMonthlyUsd: 80,
        downgradeSavingsUsd: 170,
        cachingSavingsUsd: 10,
        batchSavingsUsd: 20,
        routingSavingsUsd: 0,
        committedSavingsUsd: 20,
        reasonSummary: 'Switching to Flash Lite with 50% batch scheduling lowers nightly spend.',
        topThreeOptions: [],
      },
      {
        workloadName: 'Customer Support Copilot',
        currentProvider: 'OpenAI',
        currentModelId: 'gpt-5',
        currentModelName: 'GPT-5',
        recommendedProvider: 'OpenAI',
        recommendedModelId: 'gpt-5-mini',
        recommendedModelName: 'GPT-5 mini',
        routingSplitPct: 40,
        requestsPerMonth: 50000,
        avgInputTokens: 2000,
        avgOutputTokens: 400,
        taskType: 'CHAT',
        qualityRequirement: 'GOOD_ENOUGH',
        currentMonthlyUsd: 900,
        optimizedMonthlyUsd: 256,
        downgradeSavingsUsd: 430,
        cachingSavingsUsd: 80,
        batchSavingsUsd: 20,
        routingSavingsUsd: 50,
        committedSavingsUsd: 64,
        reasonSummary: 'Downgrade to GPT-5 mini plus prompt caching and FAQ routing.',
        topThreeOptions: [],
      },
    ],
  };
}

describe('Executive PDF Summary Generator', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('builds structured executive summary model sorted by savings impact', () => {
    const model = buildExecutiveSummaryModel(buildSampleReport(), {
      preparedFor: 'Acme CFO Office',
      executiveNotes: 'Prioritize Q1 rollout for support copilot.',
      shareUrl: 'https://example.com/reports/abc123def456',
    });

    expect(model.filename).toBe('acme-cfo-office-executive-summary-2026-12-15.pdf');
    expect(model.tierBadgeLabel).toBe('High-Impact Savings Opportunity');
    expect(model.workloads[0]?.workloadName).toBe('Customer Support Copilot');
    expect(model.workloads[0]?.monthlySavingsUsd).toBe(644);
    expect(model.levers).toHaveLength(5);
    expect(model.executiveNarrative).toContain('$10,368.00 in annual savings');
    expect(model.executiveNarrative).toContain('Model Downgrade');
  });

  it('renders multi-section executive PDF document without errors', () => {
    const result = generateExecutivePdf(buildSampleReport(), {
      preparedFor: 'Acme Engineering',
      executiveNotes: 'Target Q2 migration.',
      shareUrl: 'https://example.com/reports/abc123def456',
      download: false,
    });

    expect(result.pageCount).toBeGreaterThanOrEqual(1);
    expect(result.filename).toBe('acme-engineering-executive-summary-2026-12-15.pdf');
  });

  it('opens Executive PDF modal from OptimizationResultsView and triggers download', () => {
    const originalGenerate = pdfGenerator.generateExecutivePdf;
    const generateSpy = vi
      .spyOn(pdfGenerator, 'generateExecutivePdf')
      .mockImplementation((r, opts) => originalGenerate(r, { ...opts, download: false }));
    const report = buildSampleReport();

    render(
      <ThemeProvider>
        <ToastProvider>
          <MemoryRouter>
            <OptimizationResultsView report={report} />
          </MemoryRouter>
        </ToastProvider>
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /download executive pdf/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/prepared for/i), {
      target: { value: 'Board Audit Committee' },
    });
    fireEvent.change(screen.getByLabelText(/executive notes/i), {
      target: { value: 'Approved for Q1.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /download pdf summary/i }));
    expect(generateSpy).toHaveBeenCalledWith(
      report,
      expect.objectContaining({
        preparedFor: 'Board Audit Committee',
        executiveNotes: 'Approved for Q1.',
      }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
