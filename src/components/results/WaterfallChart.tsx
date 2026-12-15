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
import { useTheme } from '../../context/ThemeContext';
import type { OptimizationReportData } from '../../services/api';

export function WaterfallChart({ report }: { report: OptimizationReportData }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const postDowngrade = Math.max(0, report.currentMonthlyUsd - report.downgradeSavingsUsd);
  const postCaching = Math.max(0, postDowngrade - report.cachingSavingsUsd);
  const postBatch = Math.max(0, postCaching - report.batchSavingsUsd);
  const postRouting = Math.max(0, postBatch - report.routingSavingsUsd);
  const finalSpend = report.optimizedMonthlyUsd;

  const data = [
    { stage: 'Baseline', amount: report.currentMonthlyUsd, color: '#64748b' },
    { stage: 'Downgrade', amount: postDowngrade, color: '#6366f1' },
    { stage: 'Caching', amount: postCaching, color: '#4f46e5' },
    { stage: 'Batch', amount: postBatch, color: '#0284c7' },
    { stage: 'Routing', amount: postRouting, color: '#06b6d4' },
    { stage: 'Committed*', amount: finalSpend, color: '#10b981' },
  ];

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 12, left: -8, bottom: 4 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke={isDark ? '#1e293b' : '#e2e8f0'}
          />
          <XAxis
            dataKey="stage"
            tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#475569' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#475569' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) =>
              Number(v) >= 1000 ? `$${(Number(v) / 1000).toFixed(1)}k` : `$${Number(v).toFixed(0)}`
            }
          />
          <Tooltip
            formatter={(val) => [
              `$${Number(val).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}/mo`,
              'Projected Spend',
            ]}
            contentStyle={{
              backgroundColor: isDark ? '#0f172a' : '#ffffff',
              borderColor: isDark ? '#334155' : '#e2e8f0',
              borderRadius: '0.75rem',
              fontSize: '12px',
              color: isDark ? '#f8fafc' : '#0f172a',
            }}
          />
          <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.stage} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
