// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ThemeProvider } from '../src/context/ThemeContext';
import { ToastProvider } from '../src/context/ToastContext';
import { WORKLOAD_STORAGE_KEY } from '../src/hooks/useWorkloadDrafts';
import { AnalyzerWorkspacePage } from '../src/pages/AnalyzerWorkspacePage';

function renderWorkspace() {
  return render(
    <ThemeProvider>
      <ToastProvider>
        <MemoryRouter>
          <AnalyzerWorkspacePage />
        </MemoryRouter>
      </ToastProvider>
    </ThemeProvider>,
  );
}

describe('Phase 3 Workload Input Workspace', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('validates required workload name and saves a valid workload to localStorage', () => {
    renderWorkspace();

    fireEvent.click(screen.getByRole('button', { name: /add your first workload/i }));

    // Submit empty form -> expect validation error
    fireEvent.click(screen.getByRole('button', { name: /^save workload$/i }));
    expect(screen.getByText(/enter a short name for this workload/i)).toBeInTheDocument();

    // Fill form and submit
    fireEvent.change(screen.getByLabelText(/^workload name$/i), {
      target: { value: 'Customer Helpdesk Bot' },
    });
    fireEvent.change(screen.getByRole('spinbutton', { name: /monthly requests/i }), {
      target: { value: '45000' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^save workload$/i }));

    expect(screen.getByText('Customer Helpdesk Bot')).toBeInTheDocument();

    const stored = JSON.parse(window.localStorage.getItem(WORKLOAD_STORAGE_KEY) || '[]');
    expect(stored).toHaveLength(1);
    expect(stored[0].label).toBe('Customer Helpdesk Bot');
    expect(stored[0].requestsPerMonth).toBe(45000);
  });

  it('restores saved workloads from localStorage on re-mount and supports removal', () => {
    window.localStorage.setItem(
      WORKLOAD_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'persisted-1',
          label: 'Persisted RAG Pipeline',
          provider: 'google',
          modelId: 'gemini-2.5-flash',
          requestsPerMonth: 120000,
          avgInputTokens: 3000,
          avgOutputTokens: 400,
          taskType: 'rag',
          qualityRequirement: 'good_enough',
          repeatedPrefixPct: 55,
          batchablePct: 20,
        },
      ]),
    );

    renderWorkspace();

    expect(screen.getByText('Persisted RAG Pipeline')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /remove persisted rag pipeline/i }));
    expect(screen.queryByText('Persisted RAG Pipeline')).not.toBeInTheDocument();
  });
});
