import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
  interactive?: boolean;
}

export function Card({
  glass = false,
  interactive = false,
  className = '',
  children,
  ...props
}: CardProps) {
  const base = glass
    ? 'bg-white/80 dark:bg-slate-900/70 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80'
    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800';

  const hover = interactive
    ? 'transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-lg hover:shadow-slate-900/5 dark:hover:shadow-indigo-950/30'
    : '';

  return (
    <div className={`rounded-2xl shadow-xs ${base} ${hover} ${className}`} {...props}>
      {children}
    </div>
  );
}
