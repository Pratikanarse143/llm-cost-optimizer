import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';

const STEPS = [
  {
    step: '01',
    title: 'Describe or configure workloads',
    description:
      'Type a plain-English summary of your AI traffic or configure provider, model, token counts, task type, and quality tolerances manually.',
  },
  {
    step: '02',
    title: 'Confirm extracted assumptions',
    description:
      'Review any AI-inferred token lengths, prefix percentages, or batch eligibility flags before running calculations.',
  },
  {
    step: '03',
    title: 'Inspect the 5-lever waterfall',
    description:
      'Our Java Spring Boot engine computes baseline spend, model downgrade, prompt caching, batch pricing, smart routing, and committed capacity.',
  },
  {
    step: '04',
    title: 'Save or share your audit',
    description:
      'Email the full optimization summary or copy a public report URL stripped of private lead details to share with finance and engineering.',
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-b border-slate-200/80 bg-white py-16 dark:border-slate-800/80 dark:bg-slate-950 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
              How It Works
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              From raw usage notes to a verified savings plan in four steps
            </h2>
          </div>
          <Link to="/analyze">
            <Button variant="outline">
              Launch Optimizer
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900/60"
            >
              <span className="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400">
                {item.step}
              </span>
              <h3 className="mt-3 font-display text-base font-bold text-slate-950 dark:text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
