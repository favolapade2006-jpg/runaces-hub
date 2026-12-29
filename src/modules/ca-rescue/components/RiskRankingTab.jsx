import { useState, useMemo } from 'react';
import {
  ShieldAlert,
  Flame,
  CheckCircle2,
  AlertTriangle,
  GitBranch,
  Clock,
} from 'lucide-react';
import { formatScore } from '../utils';

export default function RiskRankingTab({ riskRanked, scale }) {
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    if (filter === 'at-risk') {
      return riskRanked.filter(
        (c) =>
          c.hasCa &&
          (['impossible', 'critical', 'stretch'].includes(c.statusKey) ||
            c.passDanger ||
            c.passImpossible)
      );
    }
    if (filter === 'pass-risk') {
      return riskRanked.filter(
        (c) => c.hasCa && (c.passDanger || c.passImpossible || c.statusKey === 'critical')
      );
    }
    if (filter === 'secured') {
      return riskRanked.filter((c) => c.hasCa && c.statusKey === 'secured');
    }
    return riskRanked;
  }, [riskRanked, filter]);

  const counts = useMemo(
    () => ({
      all: riskRanked.length,
      atRisk: riskRanked.filter(
        (c) =>
          c.hasCa &&
          (['impossible', 'critical', 'stretch'].includes(c.statusKey) ||
            c.passDanger ||
            c.passImpossible)
      ).length,
      critical: riskRanked.filter(
        (c) => c.hasCa && (c.passDanger || c.passImpossible || c.statusKey === 'critical')
      ).length,
      secured: riskRanked.filter((c) => c.hasCa && c.statusKey === 'secured').length,
    }),
    [riskRanked]
  );

  return (
    <div className="space-y-4">
      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: `All (${counts.all})` },
            { id: 'at-risk', label: `At Risk (${counts.atRisk})` },
            { id: 'pass-risk', label: `Critical (${counts.critical})` },
            { id: 'secured', label: `Secured (${counts.secured})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                filter === item.id
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/40 dark:text-emerald-300'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Ordered by carryover risk, target gap, units & prerequisite ripple
        </span>
      </div>

      {/* Priority Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white/95 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No courses match this filter right now.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((c, idx) => (
            <div
              key={c.id}
              className={`relative overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/90 border p-4 shadow-sm space-y-3 ${c.status.border}`}
            >
              <div
                className={`absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b ${c.status.bar}`}
              />

              <div className="pl-2 flex flex-col md:flex-row md:items-start justify-between gap-3">
                {/* Course Identity */}
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg text-xs font-extrabold bg-slate-100 text-[#182B49] dark:bg-slate-800 dark:text-slate-200 font-mono">
                      #{idx + 1}
                    </span>
                    <span className="font-mono text-base font-extrabold text-[#182B49] dark:text-white">
                      {c.code}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {c.units}u · {c.caMax}/{c.examMax}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${c.status.badge}`}
                    >
                      {c.statusKey === 'secured' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : c.statusKey === 'pending' ? (
                        <Clock className="w-3 h-3" />
                      ) : c.statusKey === 'critical' || c.statusKey === 'impossible' ? (
                        <Flame className="w-3 h-3" />
                      ) : (
                        <ShieldAlert className="w-3 h-3" />
                      )}
                      {c.status.label}
                    </span>
                    {c.downstreamCount > 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/35">
                        <GitBranch className="w-3 h-3" />
                        Unlocks {c.downstreamCount} downstream
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {c.title}
                  </p>
                </div>

                {/* Primary Rescue Numbers */}
                <div className="flex flex-wrap items-center gap-3 md:text-right shrink-0">
                  {c.hasCa ? (
                    <>
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                          CA Locked
                        </div>
                        <div className="text-sm font-mono font-bold text-[#182B49] dark:text-white tabular-nums">
                          {formatScore(c.caScore)}/{c.caMax}{' '}
                          <span className="text-slate-400 font-normal">
                            ({Math.round(c.caPct)}%)
                          </span>
                        </div>
                      </div>

                      <div className="pl-3 border-l border-slate-200 dark:border-slate-800">
                        <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                          Pass Floor ({scale.passLabel})
                        </div>
                        <div
                          className={`text-sm font-mono font-bold tabular-nums ${
                            c.passImpossible
                              ? 'text-red-600 dark:text-red-400'
                              : c.passDanger
                              ? 'text-rose-600 dark:text-rose-400'
                              : c.passSecured
                              ? 'text-teal-600 dark:text-teal-400'
                              : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {c.passImpossible
                            ? 'Carryover'
                            : c.passSecured
                            ? 'Secured'
                            : `${formatScore(c.neededForPass)}/${c.examMax} (${Math.round(c.neededForPassPct)}%)`}
                        </div>
                      </div>
                    </>
                  ) : (
                    <span className="text-xs text-slate-400">
                      Enter CA score in the Courses tab
                    </span>
                  )}
                </div>
              </div>

              {/* Pass Warning Callout */}
              {c.hasCa && (c.passImpossible || c.passDanger) && (
                <div className="ml-2 rounded-xl bg-red-50 border border-red-200 dark:bg-red-500/10 dark:border-red-500/30 px-3 py-2 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    {c.passImpossible
                      ? `Even 100% in the exam caps you at ${formatScore(c.maxTotal)}/100. Check with your course adviser or plan for a retake.`
                      : `Carryover danger: you need ${formatScore(c.neededForPass)}/${c.examMax} (${Math.round(c.neededForPassPct)}%) just to clear the ${scale.passMin} pass mark.`}
                  </span>
                </div>
              )}

              {/* Full Grade Target Matrix */}
              {c.hasCa && (
                <div className="pl-2 grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {c.matrix.map((m) => {
                    const isSelectedTarget = m.label === c.targetObj.label;
                    return (
                      <div
                        key={m.label}
                        className={`rounded-xl px-2.5 py-2 border text-center ${
                          isSelectedTarget
                            ? 'bg-cyan-50/80 border-cyan-400 dark:bg-cyan-500/15 dark:border-cyan-400/60'
                            : 'bg-slate-50 dark:bg-slate-950/70 border-slate-200/80 dark:border-slate-800'
                        }`}
                      >
                        <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                          {m.label} ({m.min}+)
                        </div>
                        {m.secured ? (
                          <div className="text-xs font-extrabold text-teal-600 dark:text-teal-400 mt-0.5">
                            Locked
                          </div>
                        ) : !m.achievable ? (
                          <div className="text-xs font-bold text-red-500/80 dark:text-red-400/80 mt-0.5">
                            Impossible
                          </div>
                        ) : (
                          <div className="font-mono text-xs font-extrabold text-[#182B49] dark:text-white mt-0.5 tabular-nums">
                            {formatScore(m.needed)}/{c.examMax}{' '}
                            <span className="text-[10px] font-normal text-slate-500">
                              ({Math.round(m.pct)}%)
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}