import { Award, BookOpen, ShieldAlert, TrendingUp } from 'lucide-react';

export default function KpiHeader({ stats, standing, firstClassMeter, entryMode, retakePolicy, blockedCount }) {
  const size = 88;
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(1, stats.cgpa / 5));
  const dashOffset = circumference * (1 - progress);
  const gradientId = 'cgpa-gauge-gradient';

  const meterColor =
    firstClassMeter.state === 'cushion'
      ? 'from-emerald-500 via-teal-400 to-cyan-500'
      : firstClassMeter.state === 'gap'
      ? 'from-sky-500 via-cyan-400 to-violet-500'
      : firstClassMeter.state === 'out-of-reach'
      ? 'from-amber-500 to-rose-500'
      : 'from-slate-300 to-slate-400 dark:from-slate-700 dark:to-slate-600';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
      {/* Card 1: Radial CGPA Gauge */}
      <div className="relative overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm flex items-center gap-4">
        <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${standing.topBar}`} />
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="-rotate-90">
            <defs>
              <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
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
              className="stroke-slate-200 dark:stroke-slate-800"
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              strokeWidth={stroke}
              strokeLinecap="round"
              stroke={`url(#${gradientId})`}
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-500 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-extrabold text-[#182B49] dark:text-white tabular-nums leading-none">
              {stats.cgpa.toFixed(2)}
            </span>
            <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 mt-0.5">
              / 5.00
            </span>
          </div>
        </div>

        <div className="min-w-0 space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Cumulative GPA
          </div>
          <div
            className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${standing.bg} ${standing.color}`}
          >
            <Award className="w-3 h-3 shrink-0" />
            <span className="truncate">{standing.shortLabel}</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {stats.totalQualityPoints.toFixed(0)} QP · {stats.attemptedUnits}u denom
          </div>
        </div>
      </div>

      {/* Card 2: First-Class Cushion / Gap Meter */}
      <div className="relative overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between">
        <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${meterColor}`} />
        <div className="flex items-start justify-between gap-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {firstClassMeter.state === 'cushion' ? '1st Class Cushion' : '1st Class Gap'}
          </div>
          <TrendingUp
            className={`w-4 h-4 shrink-0 ${
              firstClassMeter.state === 'cushion'
                ? 'text-emerald-600 dark:text-emerald-400'
                : firstClassMeter.state === 'out-of-reach'
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-sky-600 dark:text-sky-400'
            }`}
          />
        </div>

        <div className="mt-1">
          <div className="text-xl font-extrabold text-[#182B49] dark:text-white tabular-nums">
            {firstClassMeter.headline}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
            {firstClassMeter.subline}
          </p>
        </div>

        <div className="mt-3 h-2 rounded-full bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${meterColor} transition-all duration-500`}
            style={{ width: `${Math.max(firstClassMeter.pct > 0 ? 6 : 0, firstClassMeter.pct)}%` }}
          />
        </div>
      </div>

      {/* Card 3: Degree Progress */}
      <div className="relative overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500" />
        <div className="flex items-start justify-between gap-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Curriculum Progress
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/30 uppercase">
            <BookOpen className="w-3 h-3" />
            {entryMode === 'de' ? 'DE 200L' : 'UTME'}
          </span>
        </div>

        <div className="mt-1">
          <div className="text-xl font-extrabold text-[#182B49] dark:text-white tabular-nums">
            {stats.curriculumGradedUnits}
            <span className="text-sm font-medium text-slate-400 dark:text-slate-500">
              {' '}
              / {stats.totalCurriculumUnits}u
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {stats.remainingUnits}u ungraded · {stats.completionPct}% complete
          </p>
        </div>

        <div className="mt-3 h-2 rounded-full bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500 transition-all duration-500"
            style={{ width: `${stats.completionPct}%` }}
          />
        </div>
      </div>

      {/* Card 4: Carryover & Blocker Risk */}
      <div className="relative overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between">
        <div
          className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${
            stats.activeFailedCount > 0
              ? 'from-red-500 via-rose-500 to-orange-500'
              : 'from-violet-500 via-purple-500 to-fuchsia-500'
          }`}
        />
        <div className="flex items-start justify-between gap-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Carryovers & Locks
          </div>
          <ShieldAlert
            className={`w-4 h-4 shrink-0 ${
              stats.activeFailedCount > 0
                ? 'text-red-600 dark:text-red-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          />
        </div>

        <div className="mt-1">
          <div className="text-xl font-extrabold text-[#182B49] dark:text-white tabular-nums">
            {stats.activeFailedCount}
            <span className="text-sm font-medium text-slate-400 dark:text-slate-500"> active</span>
          </div>
          <p
            className={`text-xs mt-0.5 ${
              blockedCount > 0
                ? 'text-red-600 dark:text-red-400 font-medium'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {blockedCount > 0
              ? `${blockedCount} downstream course(s) blocked`
              : stats.clearedRetakeCount > 0
              ? `${stats.clearedRetakeCount} retake(s) cleared`
              : 'All prerequisite chains clear'}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px]">
          <span className="text-slate-500 dark:text-slate-400">Retake math</span>
          <span className="font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-800">
            {retakePolicy === 'keep' ? 'Keep F' : 'Replace F'}
          </span>
        </div>
      </div>
    </div>
  );
}