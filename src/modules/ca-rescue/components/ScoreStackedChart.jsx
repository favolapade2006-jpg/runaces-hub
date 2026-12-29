import { BarChart3 } from 'lucide-react';
import { formatScore } from '../utils';

export default function ScoreStackedChart({ analyzedCourses, scale }) {
  const entered = analyzedCourses.filter((c) => c.hasCa);

  const markers = [
    { val: scale.passMin, label: `${scale.passMin} ${scale.passLabel}`, line: 'border-rose-400/70', text: 'text-rose-600 dark:text-rose-400' },
    { val: 50, label: '50 C', line: 'border-amber-400/70', text: 'text-amber-700 dark:text-amber-400' },
    { val: 60, label: '60 B', line: 'border-sky-400/70', text: 'text-sky-700 dark:text-sky-400' },
    { val: 70, label: '70 A', line: 'border-emerald-500/80', text: 'text-emerald-700 dark:text-emerald-400' },
  ];

  return (
    <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-indigo-600 text-white flex items-center justify-center shadow-sm shadow-cyan-500/20">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#182B49] dark:text-white">
              CA-to-Target Score Map
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Solid bar = locked CA · Translucent bar = exam points still needed · Thin tick = max ceiling (100% exam)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-gradient-to-r from-cyan-500 to-indigo-500" />
            CA Locked
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-400/50 border border-amber-500/70" />
            Exam Needed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-0.5 h-3 bg-slate-800 dark:bg-white inline-block" />
            Max Total
          </span>
        </div>
      </div>

      {entered.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-dashed border-slate-300 dark:border-slate-700">
          Enter at least one CA score below (or click <strong>Load Demo</strong>) to render the score target bars.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="min-w-[520px] space-y-2.5">
            {/* Axis Header */}
            <div className="grid grid-cols-12 gap-3 items-end pb-1">
              <div className="col-span-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Course
              </div>
              <div className="col-span-7 relative h-5">
                {markers.map((m) => (
                  <span
                    key={m.val}
                    className={`absolute bottom-0 -translate-x-1/2 text-[9px] font-bold font-mono whitespace-nowrap ${m.text}`}
                    style={{ left: `${m.val}%` }}
                  >
                    {m.label}
                  </span>
                ))}
                <span className="absolute right-0 bottom-0 text-[9px] font-mono text-slate-400">
                  100
                </span>
              </div>
              <div className="col-span-2 text-right text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Need
              </div>
            </div>

            {/* Course Rows */}
            {entered.map((c) => {
              const targetGapWidth =
                c.rawNeededTarget > 0
                  ? Math.max(0, Math.min(100 - c.caScore, c.rawNeededTarget))
                  : 0;
              const isOverCeiling = c.statusKey === 'impossible';

              return (
                <div key={c.id} className="grid grid-cols-12 gap-3 items-center">
                  <div className="col-span-3 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-[#182B49] dark:text-white truncate">
                        {c.code}
                      </span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {c.targetObj.label}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                      CA {formatScore(c.caScore)}/{c.caMax} · max {formatScore(c.maxTotal)}
                    </div>
                  </div>

                  {/* Horizontal Track */}
                  <div className="col-span-7 relative h-6 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 overflow-hidden">
                    {/* Locked CA segment */}
                    <div
                      className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all duration-500"
                      style={{ width: `${Math.min(100, c.caScore)}%` }}
                    />

                    {/* Needed Exam points segment */}
                    {targetGapWidth > 0 && (
                      <div
                        className={`absolute inset-y-0 border-r-2 transition-all duration-500 ${
                          isOverCeiling
                            ? 'bg-red-500/35 border-red-500'
                            : c.statusKey === 'critical'
                            ? 'bg-rose-400/45 border-rose-500'
                            : c.statusKey === 'stretch'
                            ? 'bg-amber-400/45 border-amber-500'
                            : c.statusKey === 'moderate'
                            ? 'bg-sky-400/40 border-sky-500'
                            : 'bg-emerald-400/40 border-emerald-500'
                        }`}
                        style={{
                          left: `${Math.min(100, c.caScore)}%`,
                          width: `${targetGapWidth}%`,
                        }}
                      />
                    )}

                    {/* Dashed cutoff guides */}
                    {markers.map((m) => (
                      <div
                        key={m.val}
                        className={`absolute inset-y-0 border-l border-dashed pointer-events-none ${m.line}`}
                        style={{ left: `${m.val}%` }}
                      />
                    ))}

                    {/* Max Ceiling Tick */}
                    <div
                      title={`Max possible total: ${formatScore(c.maxTotal)}/100`}
                      className="absolute inset-y-0 w-0.5 bg-[#182B49] dark:bg-white pointer-events-none"
                      style={{ left: `${Math.min(99.5, c.maxTotal)}%` }}
                    />
                  </div>

                  {/* Need Label */}
                  <div className="col-span-2 text-right font-mono text-[11px] font-bold tabular-nums whitespace-nowrap">
                    {c.statusKey === 'secured' ? (
                      <span className="text-teal-600 dark:text-teal-400">Locked</span>
                    ) : c.statusKey === 'impossible' ? (
                      <span className="text-red-600 dark:text-red-400">
                        Max {c.bestPossibleGrade.label}
                      </span>
                    ) : (
                      <span className="text-[#182B49] dark:text-slate-100">
                        {formatScore(c.neededForTarget)}/{c.examMax}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}