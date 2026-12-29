import { AlertTriangle, Award, Gauge, Target } from 'lucide-react';
import { formatScore } from '../utils';

export default function RescueKpiHeader({
  summary,
  simExamPct,
  onSimExamPctChange,
}) {
  const hardest = summary.hardestCourse;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
      {/* Card 1: Average CA Standing */}
      <div className="relative overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500" />
        <div className="flex items-start justify-between gap-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Average CA Score
          </div>
          <Gauge className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
        </div>
        <div className="mt-1.5">
          <div className="text-2xl font-extrabold text-[#182B49] dark:text-white tabular-nums">
            {summary.enteredCount > 0 ? `${Math.round(summary.avgCaPct)}%` : '—'}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {summary.enteredCount} of {summary.totalCourses} course(s) scored
          </p>
        </div>
        <div className="mt-3 h-2 rounded-full bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all duration-500"
            style={{ width: `${Math.min(100, summary.avgCaPct)}%` }}
          />
        </div>
      </div>

      {/* Card 2: At-Risk Courses */}
      <div className="relative overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between">
        <div
          className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${
            summary.passRiskCount > 0
              ? 'from-red-500 to-rose-500'
              : summary.atRiskCount > 0
              ? 'from-amber-400 to-orange-500'
              : 'from-emerald-500 to-teal-400'
          }`}
        />
        <div className="flex items-start justify-between gap-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            At-Risk Courses
          </div>
          <AlertTriangle
            className={`w-4 h-4 shrink-0 ${
              summary.atRiskCount > 0
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          />
        </div>
        <div className="mt-1.5">
          <div className="text-2xl font-extrabold text-[#182B49] dark:text-white tabular-nums">
            {summary.atRiskCount}
            <span className="text-sm font-medium text-slate-400 dark:text-slate-500">
              {' '}
              courses
            </span>
          </div>
          <p
            className={`text-xs mt-0.5 ${
              summary.passRiskCount > 0
                ? 'text-red-600 dark:text-red-400 font-medium'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {summary.passRiskCount > 0
              ? `${summary.passRiskCount} in carryover danger`
              : summary.impossibleCount > 0
              ? `${summary.impossibleCount} target(s) capped`
              : summary.enteredCount > 0
              ? `${summary.securedCount} target(s) already locked`
              : 'Enter CA scores to rank risk'}
          </p>
        </div>
        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>Active units</span>
          <span className="font-mono font-semibold text-[#182B49] dark:text-slate-200 tabular-nums">
            {summary.totalUnits}u
          </span>
        </div>
      </div>

      {/* Card 3: Hardest Rescue Target */}
      <div className="relative overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-500 via-fuchsia-500 to-rose-500" />
        <div className="flex items-start justify-between gap-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Top Priority Rescue
          </div>
          <Target className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
        </div>
        <div className="mt-1.5 min-w-0">
          {hardest ? (
            <>
              <div className="text-xl font-extrabold font-mono text-[#182B49] dark:text-white truncate">
                {hardest.code}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                {hardest.statusKey === 'impossible'
                  ? `${hardest.targetObj.label} out of reach (max ${hardest.bestPossibleGrade.label})`
                  : `Needs ${formatScore(hardest.neededForTarget)}/${hardest.examMax} (${Math.round(hardest.neededForTargetPct)}%) for ${hardest.targetObj.label}`}
              </p>
            </>
          ) : (
            <>
              <div className="text-xl font-extrabold text-[#182B49] dark:text-white">
                —
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {summary.enteredCount > 0
                  ? 'All targets currently secured'
                  : 'Waiting for CA scores'}
              </p>
            </>
          )}
        </div>
        <div className="mt-3 flex items-center justify-between text-[11px]">
          <span className="text-slate-500 dark:text-slate-400">Urgency</span>
          {hardest ? (
            <span className={`font-semibold px-2 py-0.5 rounded-full border ${hardest.status.badge}`}>
              {hardest.status.label}
            </span>
          ) : (
            <span className="text-slate-400">—</span>
          )}
        </div>
      </div>

      {/* Card 4: Projected SGPA + Exam Effort Slider */}
      <div className="relative overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500" />
        <div className="flex items-start justify-between gap-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Simulated SGPA
          </div>
          <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <div className="text-2xl font-extrabold text-[#182B49] dark:text-white tabular-nums">
            {summary.enteredCount > 0 ? summary.simSgpa.toFixed(2) : '—'}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            Target cap: <strong className="text-emerald-700 dark:text-emerald-400">{summary.enteredCount > 0 ? summary.targetSgpa.toFixed(2) : '—'}</strong>
          </div>
        </div>
        <div className="mt-2.5 space-y-1">
          <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
            <span>If you avg in exams</span>
            <span className="font-mono font-bold text-[#182B49] dark:text-cyan-300 tabular-nums">
              {simExamPct}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={simExamPct}
            onChange={(e) => onSimExamPctChange(Number(e.target.value))}
            aria-label="Simulated average exam percentage"
            className="w-full accent-emerald-500 cursor-pointer h-1.5"
          />
        </div>
      </div>
    </div>
  );
}