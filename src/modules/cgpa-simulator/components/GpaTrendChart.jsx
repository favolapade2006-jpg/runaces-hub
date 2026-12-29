import { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { getStanding } from '../utils';

export default function GpaTrendChart({ trendSeries, selectedSemesterId, onSelectSemester }) {
  const [hoveredId, setHoveredId] = useState(null);

  const width = 760;
  const height = 240;
  const padLeft = 42;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const count = trendSeries.length;
  const slotW = count > 0 ? plotW / count : plotW;
  const barW = Math.min(44, Math.max(20, slotW * 0.56));

  const yPos = (gpa) => padTop + plotH - (Math.max(0, Math.min(5, gpa)) / 5) * plotH;

  const gradedPoints = trendSeries
    .map((item, idx) => {
      if (item.gpa === null) return null;
      return {
        x: padLeft + idx * slotW + slotW / 2,
        y: yPos(item.gpa),
        item,
      };
    })
    .filter(Boolean);

  const linePoints = gradedPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const hovered = trendSeries.find((s) => s.id === hoveredId) || null;

  const refLines = [
    { val: 4.5, label: '4.50 1st', stroke: 'stroke-emerald-500/70', text: 'fill-emerald-600 dark:fill-emerald-400' },
    { val: 3.5, label: '3.50 2:1', stroke: 'stroke-sky-500/55', text: 'fill-sky-600 dark:fill-sky-400' },
    { val: 2.4, label: '2.40 2:2', stroke: 'stroke-amber-500/55', text: 'fill-amber-600 dark:fill-amber-400' },
  ];

  return (
    <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-indigo-600 text-white flex items-center justify-center shadow-sm shadow-cyan-500/20">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#182B49] dark:text-white">
              Semester GPA Trend
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Click any bar to jump to that semester · dashed lines mark degree class cutoffs
            </p>
          </div>
        </div>

        <div className="min-h-[28px] flex items-center">
          {hovered ? (
            <div className="inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-800 dark:bg-slate-950 dark:border-slate-700 dark:text-slate-200">
              <span className="font-mono font-bold">{hovered.shortLabel}</span>
              {hovered.gpa !== null ? (
                <>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {hovered.gpa.toFixed(2)}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    ({hovered.completedUnits}/{hovered.plannedUnits}u)
                  </span>
                  {hovered.hasClearedRetake && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30">
                      Retake cleared
                    </span>
                  )}
                </>
              ) : (
                <span className="text-slate-500 dark:text-slate-400">
                  Not graded ({hovered.plannedUnits}u planned)
                </span>
              )}
            </div>
          ) : (
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              {gradedPoints.length} of {trendSeries.length} semester(s) graded
            </span>
          )}
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[500px] h-auto select-none"
          role="img"
          aria-label="Semester GPA trend bar and line chart"
        >
          <defs>
            <linearGradient id="bar-emerald" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="bar-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0ea5e9" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="bar-amber" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#f97316" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="bar-rose" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0.85" />
            </linearGradient>
          </defs>

          {/* Horizontal baseline grid */}
          {[0, 1, 2, 3, 4, 5].map((tick) => (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={yPos(tick)}
                x2={width - padRight}
                y2={yPos(tick)}
                className="stroke-slate-200/80 dark:stroke-slate-800/90"
                strokeWidth="1"
              />
              <text
                x={padLeft - 10}
                y={yPos(tick) + 4}
                textAnchor="end"
                className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
              >
                {tick.toFixed(1)}
              </text>
            </g>
          ))}

          {/* Degree threshold reference lines */}
          {refLines.map((ref) => (
            <g key={ref.val}>
              <line
                x1={padLeft}
                y1={yPos(ref.val)}
                x2={width - padRight}
                y2={yPos(ref.val)}
                className={ref.stroke}
                strokeWidth="1.2"
                strokeDasharray="5 4"
              />
              <text
                x={width - padRight - 2}
                y={yPos(ref.val) - 4}
                textAnchor="end"
                className={`${ref.text} text-[9px] font-semibold`}
              >
                {ref.label}
              </text>
            </g>
          ))}

          {/* Semester Bars */}
          {trendSeries.map((item, idx) => {
            const cx = padLeft + idx * slotW + slotW / 2;
            const bx = cx - barW / 2;
            const isSelected = item.id === selectedSemesterId;
            const isHovered = item.id === hoveredId;

            let fill = 'url(#bar-emerald)';
            if (item.gpa !== null) {
              if (item.gpa < 2.4) fill = 'url(#bar-rose)';
              else if (item.gpa < 3.5) fill = 'url(#bar-amber)';
              else if (item.gpa < 4.5) fill = 'url(#bar-sky)';
            }

            const barTop = item.gpa !== null ? yPos(item.gpa) : padTop + plotH - 28;
            const barH = item.gpa !== null ? Math.max(4, padTop + plotH - barTop) : 28;

            return (
              <g
                key={item.id}
                className="cursor-pointer"
                onClick={() => onSelectSemester(item.id)}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                {/* Invisible wider hit column */}
                <rect
                  x={padLeft + idx * slotW}
                  y={padTop}
                  width={slotW}
                  height={plotH + padBottom}
                  fill="transparent"
                />

                {item.gpa !== null ? (
                  <>
                    <rect
                      x={bx}
                      y={barTop}
                      width={barW}
                      height={barH}
                      rx="8"
                      fill={fill}
                      opacity={isHovered || isSelected ? 1 : 0.82}
                      className="transition-all duration-300"
                    />
                    {isSelected && (
                      <rect
                        x={bx - 3}
                        y={barTop - 3}
                        width={barW + 6}
                        height={barH + 6}
                        rx="10"
                        fill="none"
                        stroke={getStanding(item.gpa, item.attemptedUnits).strokeFrom}
                        strokeWidth="2"
                        strokeOpacity="0.85"
                      />
                    )}
                    <text
                      x={cx}
                      y={Math.max(padTop + 10, barTop - 6)}
                      textAnchor="middle"
                      className="fill-[#182B49] dark:fill-slate-100 text-[10px] font-bold font-mono"
                    >
                      {item.gpa.toFixed(2)}
                    </text>
                  </>
                ) : (
                  <rect
                    x={bx}
                    y={barTop}
                    width={barW}
                    height={barH}
                    rx="8"
                    className={
                      isSelected
                        ? 'fill-cyan-500/15 stroke-cyan-500/70'
                        : 'fill-slate-100/80 dark:fill-slate-800/40 stroke-slate-300 dark:stroke-slate-700'
                    }
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                  />
                )}

                <text
                  x={cx}
                  y={height - 14}
                  textAnchor="middle"
                  className={`text-[10px] font-mono ${
                    isSelected
                      ? 'fill-cyan-700 dark:fill-cyan-300 font-bold'
                      : 'fill-slate-500 dark:fill-slate-400 font-medium'
                  }`}
                >
                  {item.shortLabel}
                </text>
              </g>
            );
          })}

          {/* Connecting trend polyline */}
          {gradedPoints.length >= 2 && (
            <polyline
              fill="none"
              points={linePoints}
              className="stroke-[#182B49]/75 dark:stroke-white/80 pointer-events-none"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}

          {/* Trend dots */}
          {gradedPoints.map((pt) => (
            <circle
              key={`dot-${pt.item.id}`}
              cx={pt.x}
              cy={pt.y}
              r="3.5"
              className="fill-white dark:fill-slate-950 stroke-[#182B49] dark:stroke-cyan-300 pointer-events-none"
              strokeWidth="2"
            />
          ))}
        </svg>
      </div>
    </div>
  );
}