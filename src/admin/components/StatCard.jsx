// src/admin/components/StatCard.jsx
import { memo } from 'react';

/**
 * Reusable KPI card for the dashboard.
 * @param {{ title, value, sub, icon, accent, trend }} props
 */
export const StatCard = memo(function StatCard({
  title,
  value,
  sub,
  icon,
  accent = 'blue',   // 'blue' | 'green' | 'amber' | 'purple' | 'rose'
  trend,             // optional: { value: '+12%', up: true }
}) {
  const accents = {
    blue:   { bg: 'bg-brand-50 dark:bg-brand-900/30',  icon: 'text-brand-600 dark:text-brand-400',  border: 'border-brand-100 dark:border-brand-900/50' },
    green:  { bg: 'bg-green-50 dark:bg-green-900/30',  icon: 'text-green-600 dark:text-green-400',  border: 'border-green-100 dark:border-green-900/50' },
    amber:  { bg: 'bg-amber-50 dark:bg-amber-900/30',  icon: 'text-amber-600 dark:text-amber-400',  border: 'border-amber-100 dark:border-amber-900/50' },
    purple: { bg: 'bg-purple-50 dark:bg-purple-900/30',icon: 'text-purple-600 dark:text-purple-400', border: 'border-purple-100 dark:border-purple-900/50' },
    rose:   { bg: 'bg-rose-50 dark:bg-rose-900/30',    icon: 'text-rose-600 dark:text-rose-400',    border: 'border-rose-100 dark:border-rose-900/50' },
  };
  const a = accents[accent] || accents.blue;

  return (
    <div className={`card p-5 flex items-start gap-4 border ${a.border}`}>
      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${a.bg}`}>
        <span className={a.icon}>{icon}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1">
          {title}
        </p>
        <p className="text-2xl font-black text-slate-900 dark:text-white leading-none">
          {value}
        </p>
        {(sub || trend) && (
          <div className="flex items-center gap-2 mt-1.5">
            {sub && <span className="text-xs text-slate-400">{sub}</span>}
            {trend && (
              <span className={`text-xs font-semibold ${trend.up ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>
                {trend.up ? '↑' : '↓'} {trend.value}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
});
