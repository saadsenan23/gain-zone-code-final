// src/admin/components/MiniChart.jsx
// Pure SVG bar chart — zero external dependencies, lightweight, theme-aware.
import { memo, useMemo } from 'react';

/**
 * @param {{
 *   data: Array<{ label: string, value: number }>,
 *   color?: string,
 *   height?: number,
 *   formatValue?: (n: number) => string,
 *   emptyText?: string,
 * }} props
 */
export const MiniChart = memo(function MiniChart({
  data = [],
  color = '#2563eb',
  height = 120,
  formatValue = (n) => String(n),
  emptyText = 'No data yet',
}) {
  const { bars, maxVal } = useMemo(() => {
    const maxVal = Math.max(...data.map(d => d.value), 1);
    return { bars: data, maxVal };
  }, [data]);

  if (!data.length || data.every(d => d.value === 0)) {
    return (
      <div
        className="flex items-center justify-center text-xs text-slate-400 rounded-xl bg-slate-50 dark:bg-slate-800/50"
        style={{ height }}
      >
        {emptyText}
      </div>
    );
  }

  const W     = 600;
  const H     = height;
  const PAD_L = 8;
  const PAD_R = 8;
  const PAD_B = 28;   // room for labels
  const PAD_T = 8;
  const chartW = W - PAD_L - PAD_R;
  const chartH = H - PAD_T - PAD_B;
  const n      = bars.length;
  const gap    = 6;
  const barW   = (chartW - gap * (n - 1)) / n;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      style={{ height }}
      aria-hidden="true"
    >
      {/* Grid lines */}
      {[0.25, 0.5, 0.75, 1].map(frac => {
        const y = PAD_T + chartH * (1 - frac);
        return (
          <line
            key={frac}
            x1={PAD_L} x2={W - PAD_R} y1={y} y2={y}
            stroke="currentColor"
            strokeWidth="1"
            className="text-slate-200 dark:text-slate-700"
            strokeDasharray="4,4"
          />
        );
      })}

      {/* Bars */}
      {bars.map((d, i) => {
        const x    = PAD_L + i * (barW + gap);
        const pct  = d.value / maxVal;
        const bH   = Math.max(pct * chartH, d.value > 0 ? 4 : 0);
        const y    = PAD_T + chartH - bH;
        const isLast = i === bars.length - 1;

        return (
          <g key={i}>
            {/* Bar */}
            <rect
              x={x} y={y} width={barW} height={bH}
              rx="4" ry="4"
              fill={color}
              opacity={isLast ? 1 : 0.55 + (i / n) * 0.45}
            />
            {/* Value on top of bar (only if non-zero) */}
            {d.value > 0 && (
              <text
                x={x + barW / 2} y={y - 3}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={color}
              >
                {formatValue(d.value)}
              </text>
            )}
            {/* X-axis label */}
            <text
              x={x + barW / 2}
              y={H - 4}
              textAnchor="middle"
              fontSize="9"
              className="fill-slate-400"
              fill="currentColor"
            >
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
});
