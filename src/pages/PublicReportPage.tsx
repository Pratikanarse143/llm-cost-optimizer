import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';
import { OptimizationResultsView } from '../components/results/OptimizationResultsView';
import {
  getLocalReportSnapshot,
  getPublicReport,
  type OptimizationReportData,
} from '../services/api';

export function PublicReportPage() {
  const { shareToken } = useParams<{ shareToken: string }>();
  const [report, setReport] = useState<OptimizationReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!shareToken) {
      setError('Invalid report share token.');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    getPublicReport(shareToken)
      .then((data) => {
        if (!cancelled) {
          setReport(data);
          setError(null);
        }
      })
      .catch(() => {
        if (cancelled) return;
        const localReport = getLocalReportSnapshot(shareToken);
        if (localReport) {
          setReport(localReport);
          setError(null);
        } else {
          setError('This shared optimization report could not be found or is no longer available.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [shareToken]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div>
          <Link
            to="/analyze"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Run New Cost Analysis
          </Link>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
            {report ? report.title : 'Shared Optimization Report'}
          </h1>
          <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
            Public read-only view &mdash; private email and company contact details stripped
          </p>
        </div>

        <Link to="/analyze">
          <Button size="sm">Create Your Own Audit</Button>
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      ) : error || !report ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
          <div className="mt-4">
            <Link to="/analyze">
              <Button variant="outline" size="sm">
                Return to Analyzer
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <OptimizationResultsView report={report} readOnly />
      )}
    </motion.section>
  );
}
