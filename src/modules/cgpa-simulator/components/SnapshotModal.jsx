import { useState } from 'react';
import { X, Copy, Check, Cpu, Sparkles } from 'lucide-react';

export default function SnapshotModal({
  open,
  onClose,
  stats,
  standing,
  firstClassMeter,
  entryMode,
  isDemo,
  demoLabel,
}) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const size = 96;
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(1, stats.cgpa / 5));
  const dashOffset = circumference * (1 - progress);

  const dateLabel = new Date().toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  async function handleCopySummary() {
    const lines = [
      `CompEng Hub — CGPA Snapshot (${dateLabel})`,
      `CGPA: ${stats.cgpa.toFixed(2)} / 5.00 — ${standing.label}`,
      `Track: ${entryMode === 'de' ? 'Direct Entry (200L)' : 'UTME (100L)'}`,
      `Progress: ${stats.curriculumGradedUnits}/${stats.totalCurriculumUnits} units (${stats.completionPct}%)`,
      `Quality Points: ${stats.totalQualityPoints.toFixed(0)}`,
      `1st Class Status: ${firstClassMeter.headline} (${firstClassMeter.subline})`,
      stats.peakSemester
        ? `Peak Semester: ${stats.peakSemester.shortLabel} (${stats.peakSemester.gpa.toFixed(2)})`
        : null,
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl overflow-hidden bg-slate-950 text-white border border-slate-700/80 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Screenshot-ready card surface */}
        <div className="relative p-6 bg-gradient-to-br from-slate-950 via-indigo-950/85 to-slate-900">
          <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-cyan-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-emerald-500/20 blur-3xl" />

          <div className="relative space-y-5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 via-cyan-400 to-indigo-500 flex items-center justify-center text-slate-950 shadow-lg shadow-cyan-500/25">
                  <Cpu className="w-5 h-5 stroke-[2.4]" />
                </div>
                <div>
                  <div className="font-bold text-sm tracking-tight">CompEng Hub</div>
                  <div className="text-[11px] text-cyan-300/90">
                    Academic Snapshot · {dateLabel}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close snapshot modal"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isDemo && (
              <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/35">
                <Sparkles className="w-3 h-3" />
                Demo Profile: {demoLabel}
              </div>
            )}

            {/* Gauge + Standing */}
            <div className="flex items-center gap-5">
              <div className="relative shrink-0" style={{ width: size, height: size }}>
                <svg width={size} height={size} className="-rotate-90">
                  <defs>
                    <linearGradient id="snap-gauge" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={standing.strokeFrom} />
                      <stop offset="100%" stopColor={standing.strokeTo} />
                    </linearGradient>
                  </defs>
                  <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    strokeWidth={stroke}
                    className="stroke-slate-800"
                  />
                  <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    stroke="url(#snap-gauge)"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-extrabold tabular-nums">
                    {stats.cgpa.toFixed(2)}
                  </span>
                  <span className="text-[10px] text-slate-400">/ 5.00</span>
                </div>
              </div>

              <div className="space-y-1.5 min-w-0">
                <div className="text-lg font-extrabold leading-tight">{standing.label}</div>
                <div className="text-xs text-emerald-300 font-semibold">
                  {firstClassMeter.headline}
                </div>
                <div className="text-[11px] text-slate-300/90 leading-snug">
                  {firstClassMeter.subline}
                </div>
              </div>
            </div>

            {/* 4 Mini Stats */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-slate-900/75 border border-slate-700/70 p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Units Graded
                </div>
                <div className="text-base font-bold tabular-nums mt-0.5">
                  {stats.curriculumGradedUnits} / {stats.totalCurriculumUnits}
                </div>
              </div>
              <div className="rounded-xl bg-slate-900/75 border border-slate-700/70 p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Quality Points
                </div>
                <div className="text-base font-bold tabular-nums mt-0.5">
                  {stats.totalQualityPoints.toFixed(0)}
                </div>
              </div>
              <div className="rounded-xl bg-slate-900/75 border border-slate-700/70 p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Peak Semester
                </div>
                <div className="text-base font-bold tabular-nums mt-0.5 text-cyan-300">
                  {stats.peakSemester
                    ? `${stats.peakSemester.shortLabel} · ${stats.peakSemester.gpa.toFixed(2)}`
                    : '—'}
                </div>
              </div>
              <div className="rounded-xl bg-slate-900/75 border border-slate-700/70 p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Entry Track
                </div>
                <div className="text-base font-bold mt-0.5">
                  {entryMode === 'de' ? 'Direct Entry' : 'UTME 100L'}
                </div>
              </div>
            </div>

            {/* Mini Sparkline */}
            <div className="rounded-xl bg-slate-900/70 border border-slate-700/60 p-3">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-2">
                Semester Profile
              </div>
              <div className="flex items-end gap-1.5 h-14">
                {stats.trendSeries.map((sem) => {
                  const pct = sem.gpa !== null ? Math.max(12, (sem.gpa / 5) * 100) : 10;
                  const barColor =
                    sem.gpa === null
                      ? 'bg-slate-800'
                      : sem.gpa >= 4.5
                      ? 'bg-gradient-to-t from-emerald-500 to-cyan-400'
                      : sem.gpa >= 3.5
                      ? 'bg-gradient-to-t from-sky-500 to-indigo-400'
                      : sem.gpa >= 2.4
                      ? 'bg-gradient-to-t from-amber-500 to-orange-400'
                      : 'bg-gradient-to-t from-red-500 to-rose-400';
                  return (
                    <div key={sem.id} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                      <div
                        className={`w-full rounded-t-md ${barColor}`}
                        style={{ height: `${pct}%` }}
                      />
                      <span className="text-[8px] font-mono text-slate-400">
                        {sem.shortLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400">
              <span>Dept. of Computer Engineering</span>
              <span className="font-mono text-emerald-400">compeng-dept-portal</span>
            </div>
          </div>
        </div>

        {/* Actions Footer */}
        <div className="px-5 py-3.5 bg-slate-900 border-t border-slate-800 flex items-center justify-between gap-3">
          <span className="text-[11px] text-slate-400">Screenshot card or copy summary</span>
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 hover:brightness-110 transition active:scale-95"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy Summary'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}