import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Do I need to create an account or connect my API keys?',
    answer:
      'No. LLM Cost Optimizer works without registration or production API credentials. You describe or enter your monthly request volumes and token averages, and your workload drafts stay safely in browser storage until you choose to save or share a report.',
  },
  {
    question: 'Does the AI calculate my financial savings?',
    answer:
      'Never. Google Gemini is strictly limited to converting plain-English workload descriptions into structured JSON parameters for your review. Every dollar calculation runs in deterministic Java BigDecimal code inside the Spring Boot cost engine.',
  },
  {
    question: 'How do you avoid double-counting optimization levers?',
    answer:
      'Levers are evaluated in a strict waterfall order: Model Downgrade runs first against baseline spend, then Prompt Caching and Batch Pricing apply only to the remaining recommended-model spend, followed by Intelligent Routing and finally the labeled 20% Committed Capacity assumption.',
  },
  {
    question: 'What is included when I share a public report URL?',
    answer:
      'Public report URLs include your workload metrics, model recommendations, and dollar savings breakdown. Email addresses, company contact info, and personal lead details are intentionally excluded from public report payloads.',
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="bg-slate-50 py-16 dark:bg-[#060913] sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
            Frequently Asked Questions
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
            Methodology, accuracy, and privacy details
          </h2>
        </div>

        <div className="mt-10 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                >
                  <span className="font-display text-sm font-semibold text-slate-950 dark:text-white sm:text-base">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-indigo-600 dark:text-indigo-400' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
