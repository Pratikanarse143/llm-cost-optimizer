import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Code2, ShieldCheck, Layers } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

const PACKAGES = [
  'controller — REST endpoints & DTO validation',
  'service — WorkloadService, ReportService, LeadService',
  'ai — Gemini structured JSON workload extraction',
  'costengine — Deterministic BigDecimal spend math',
  'optimizer — Downgrade, Caching, Batch, Routing, Committed levers',
  'entity & repository — PostgreSQL JPA entities & Spring Data',
  'security & config — Stateless security & CORS policy',
  'exception — Global @RestControllerAdvice error formatting',
];

export function DocumentationPage() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
          Architecture &amp; Methodology
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
          Documentation
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          LLM Cost Optimizer separates natural-language workload extraction from deterministic Java
          financial calculations.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center gap-2.5 text-indigo-600 dark:text-indigo-400">
            <Layers className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
              Layered Spring Boot Architecture
            </h2>
          </div>
          <ul className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {PACKAGES.map((pkg) => (
              <li key={pkg} className="font-mono text-xs leading-relaxed">
                com.llmcostoptimizer.{pkg}
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2.5 text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
              Deterministic Calculation Principles
            </h2>
          </div>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <li>
              1. Baseline cost uses exact published per-1M input and output token rates.
            </li>
            <li>
              2. Prompt caching and batch discounts are evaluated on top of the recommended model,
              never the expensive baseline model.
            </li>
            <li>
              3. Committed Capacity applies an explicit 20% assignment-assumed discount on eligible
              remaining spend.
            </li>
            <li>
              4. Public report URLs strip lead email and company details by design.
            </li>
          </ul>
        </Card>
      </div>

      <Card className="mt-6 flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Code2 className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <div>
            <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
              Verify Live API Health
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Test the React &harr; Spring Boot REST bridge in the workspace view.
            </p>
          </div>
        </div>
        <Link to="/analyze">
          <Button>
            Open Workspace
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </Card>
    </motion.section>
  );
}
