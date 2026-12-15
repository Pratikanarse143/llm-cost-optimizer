import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Compass, Sparkles } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { AnimatedCounter } from './AnimatedCounter';
import { useTheme } from '../../context/ThemeContext';

const PREVIEW_WATERFALL = [
  { stage: 'Baseline', amount: 14820, color: '#64748b' },
  { stage: 'Downgrade', amount: 8940, color: '#6366f1' },
  { stage: 'Caching', amount: 6910, color: '#4f46e5' },
  { stage: 'Batch + Route', amount: 5762, color: '#06b6d4' },
  { stage: 'Committed', amount: 4610, color: '#10b981' },
];

const SAMPLE_WORKLOADS = [
  {
    name: 'Customer Support Chat',
    current: 'Flagship Chat (40k req/mo)',
    recommended: 'Mid-Tier + 70% Prompt Cache',
    monthlyCurrent: '$4,920',
    monthlyOptimized: '$1,380',
  },
  {
    name: 'Nightly Ticket Classification',
    current: 'Flagship Chat (200k req/mo)',
    recommended: 'Compact Model + 100% Batch API',
    monthlyCurrent: '$6,400',
    monthlyOptimized: '$1,120',
  },
  {
    name: 'Code Review Copilot',
    current: 'Frontier Coding (18k req/mo)',
    recommended: 'Complexity Router (60/40 Split)',
    monthlyCurrent: '$3,500',
    monthlyOptimized: '$2,110',
  },
];

export function HeroSection() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-slate-50 via-white to-slate-50 dark:border-slate-800/80 dark:from-[#060913] dark:via-[#0a0f1e] dark:to-[#060913]">
      {/* Subtle architectural background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.14),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.22),transparent_65%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 lg:px-8 lg:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
            Deterministic LLM Spend Intelligence &middot; No Sign-Up Required
          </p>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mt-4 font-display text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-6xl"
          >
            Stop Overpaying for AI APIs.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08 }}
            className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg"
          >
            Discover smarter AI models, optimize API usage, and reduce your LLM infrastructure
            costs.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.14 }}
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Link to="/analyze">
              <Button size="lg">
                Analyze My AI Costs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <a href="#features">
              <Button variant="outline" size="lg">
                <Compass className="h-4 w-4" aria-hidden="true" />
                Explore Features
              </Button>
            </a>
          </motion.div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
              6 Major AI Providers
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
              Deterministic Java Cost Engine
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
              Shareable Public Audit URLs
            </span>
          </div>
        </div>

        {/* Animated Illustrative Savings Strip */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          className="mt-14"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
              <span>Interactive Dashboard Preview</span>
            </div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Illustrative sample metrics &mdash; actual results depend on your workloads
            </span>
          </div>

          <Card glass className="overflow-hidden p-5 sm:p-7">
            {/* Top KPI Row */}
            <div className="grid grid-cols-1 gap-4 border-b border-slate-200/80 pb-6 dark:border-slate-800/80 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Illustrative Baseline Monthly Spend
                </p>
                <p className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                  <AnimatedCounter value={14820} prefix="$" />
                  <span className="text-sm font-normal text-slate-500 dark:text-slate-400">/mo</span>
                </p>
              </div>

              <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/60 p-4 dark:border-indigo-500/30 dark:bg-indigo-950/30">
                <p className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
                  Optimized Monthly Spend
                </p>
                <p className="mt-1.5 font-display text-2xl font-bold tracking-tight text-indigo-700 dark:text-indigo-300 sm:text-3xl">
                  <AnimatedCounter value={4610} prefix="$" />
                  <span className="text-sm font-normal text-indigo-600/80 dark:text-indigo-300/80">/mo</span>
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-4 dark:border-emerald-500/30 dark:bg-emerald-950/30">
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  Illustrative Monthly Reduction
                </p>
                <div className="mt-1.5 flex items-baseline gap-2.5">
                  <p className="font-display text-2xl font-bold tracking-tight text-emerald-700 dark:text-emerald-300 sm:text-3xl">
                    <AnimatedCounter value={10210} prefix="$" />
                  </p>
                  <span className="font-mono text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    -68.9%
                  </span>
                </div>
              </div>
            </div>

            {/* Chart + Workload Breakdown */}
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                    5-Lever Cost Waterfall (Illustrative)
                  </h2>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    USD / month
                  </span>
                </div>
                <div className="h-56 w-full rounded-xl border border-slate-200/70 bg-white/70 p-3 dark:border-slate-800 dark:bg-slate-950/50">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={PREVIEW_WATERFALL} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke={isDark ? '#1e293b' : '#e2e8f0'}
                      />
                      <XAxis
                        dataKey="stage"
                        tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#475569' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#475569' }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(val) => `$${Math.round(Number(val) / 1000)}k`}
                      />
                      <Tooltip
                        formatter={(value) => [`$${Number(value).toLocaleString('en-US')}/mo`, 'Spend']}
                        contentStyle={{
                          backgroundColor: isDark ? '#0f172a' : '#ffffff',
                          borderColor: isDark ? '#334155' : '#e2e8f0',
                          borderRadius: '0.75rem',
                          fontSize: '12px',
                          color: isDark ? '#f8fafc' : '#0f172a',
                        }}
                      />
                      <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                        {PREVIEW_WATERFALL.map((entry) => (
                          <Cell key={entry.stage} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Example Workload Optimization Breakdown
                  </h2>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    Before &rarr; After
                  </span>
                </div>
                <div className="divide-y divide-slate-200/80 overflow-hidden rounded-xl border border-slate-200/80 bg-white/80 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950/50">
                  {SAMPLE_WORKLOADS.map((row) => (
                    <div
                      key={row.name}
                      className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {row.name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {row.current} &rarr;{' '}
                          <span className="font-medium text-indigo-600 dark:text-indigo-400">
                            {row.recommended}
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-3 font-mono text-sm tabular-nums shrink-0">
                        <span className="text-slate-400 line-through">{row.monthlyCurrent}</span>
                        <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300">
                          {row.monthlyOptimized}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
