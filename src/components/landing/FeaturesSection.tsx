import {
  Calculator,
  DatabaseZap,
  Layers,
  MailCheck,
  Route,
  Sparkles,
} from 'lucide-react';
import { Card } from '../ui/Card';

const FEATURES = [
  {
    title: 'Plain-English AI Workload Intake',
    description:
      'Describe your AI stack in plain English. Google Gemini extracts structured JSON workloads with clearly flagged inferred values for your review.',
    icon: Sparkles,
  },
  {
    title: 'Multi-Workload Modeling',
    description:
      'Configure chat bots, extraction pipelines, RAG Q&A, code generation, and agentic tasks side-by-side with automatic local draft persistence.',
    icon: Layers,
  },
  {
    title: 'Deterministic Java Cost Engine',
    description:
      'Every dollar is calculated with exact Java BigDecimal arithmetic against published token rates — AI never performs financial calculations.',
    icon: Calculator,
  },
  {
    title: 'Prompt Caching & Batch Pricing',
    description:
      'Evaluate repeated system prompt prefix caching and asynchronous batch discounts strictly on top of recommended models without double-counting.',
    icon: DatabaseZap,
  },
  {
    title: 'Complexity-Aware Model Routing',
    description:
      'Split routine requests to fast compact models while preserving frontier models for high-complexity edge cases with transparent traffic split assumptions.',
    icon: Route,
  },
  {
    title: 'Email Reports & Public Audit Links',
    description:
      'Save detailed financial reports to your inbox and share read-only audit URLs with teammates while keeping email and personal contact details stripped.',
    icon: MailCheck,
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="border-b border-slate-200/80 bg-slate-50 py-16 dark:border-slate-800/80 dark:bg-[#060913] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
            Platform Capabilities
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            Built for engineering leads who demand auditable numbers
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            No vague percentage guesses. Every optimization lever follows a strict additive
            sequence so savings never exceed reality.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} interactive className="p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-slate-950 dark:text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {feature.description}
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
