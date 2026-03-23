// src/admin/components/LineChart.jsx
// Pure SVG line chart with area fill — zero dependencies, theme-aware.
import { memo, useMemo } from 'react';

export const LineChart = memo(function LineChart({
  data = [],          // Array<{ label: string, value: number }>
  color = '#2563eb',
  height = 140,
  formatValue = (n) => String(n),
  emptyText = 'No data yet',
  showArea = true,
}) {
  const nonZero = data.some(d => d.value > 0);

  if (!data.length || !nonZero) {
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
  const PAD_L = 40;
  const PAD_R = 12;
  const PAD_T = 16;
  const PAD_B = 28;
  const cW    = W - PAD_L - PAD_R;
  const cH    = H - PAD_T - PAD_B;
  const n     = data.length;
  const maxV  = Math.max(...data.map(d => d.value), 1);

  const pts = useMemo(() => data.map((d, i) => ({
    x: PAD_L + (i / (n - 1)) * cW,
    y: PAD_T + cH - (d.value / maxV) * cH,
    ...d,
  })), [data, n, cW, cH, maxV]);

  // Build smooth polyline path
  const linePath = pts.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(' ');

  // Area path (closed to bottom)
  const areaPath = linePath
    + ` L ${pts[pts.length - 1].x} ${PAD_T + cH}`
    + ` L ${pts[0].x} ${PAD_T + cH} Z`;

  // Y-axis labels
  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  // Only show some X labels to avoid crowding
  const xStep = Math.ceil(n / 7);

  const areaId = `area-${color.replace('#', '')}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height }} aria-hidden="true">
      <defs>
        <linearGradient id={areaId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Y grid lines + labels */}
      {yTicks.map(frac => {
        const y = PAD_T + cH * (1 - frac);
        const v = frac * maxV;
        return (
          <g key={frac}>
            <line
              x1={PAD_L} x2={W - PAD_R} y1={y} y2={y}
              stroke="currentColor" strokeWidth="1"
              className="text-slate-200 dark:text-slate-700"
              strokeDasharray={frac === 0 ? 'none' : '4,4'}
            />
            {frac > 0 && (
              <text x={PAD_L - 4} y={y + 4}
                textAnchor="end" fontSize="8"
                className="fill-slate-400" fill="currentColor">
                {formatValue(v)}
              </text>
            )}
          </g>
        );
      })}

      {/* Area fill */}
      {showArea && (
        <path d={areaPath} fill={`url(#${areaId})`} />
      )}

      {/* Line */}
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Dots + X labels */}
      {pts.map((p, i) => {
        const showLabel = i === 0 || i === n - 1 || i % xStep === 0;
        return (
          <g key={i}>
            {/* Dot */}
            <circle cx={p.x} cy={p.y} r={p.value > 0 ? 3.5 : 0}
              fill={color} stroke="white" strokeWidth="1.5" />
            {/* X label */}
            {showLabel && (
              <text x={p.x} y={H - 4}
                textAnchor="middle" fontSize="8"
                className="fill-slate-400" fill="currentColor">
                {p.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
});
