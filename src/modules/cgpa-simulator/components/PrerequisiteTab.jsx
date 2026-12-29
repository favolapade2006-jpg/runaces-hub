import { useState, useMemo } from 'react';
import {
  Search,
  ShieldAlert,
  ArrowRight,
  ArrowDown,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ExternalLink,
} from 'lucide-react';

const STATUS_BADGE = {
  passed: {
    label: 'Passed',
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/35',
  },
  cleared: {
    label: 'Cleared Retake',
    cls: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/35',
  },
  failed: {
    label: 'Failed (F)',
    cls: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/20 dark:text-red-300 dark:border-red-500/40',
  },
  blocked: {
    label: 'Blocked',
    cls: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/35',
  },
  pending: {
    label: 'Pending',
    cls: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
  },
};

function NodePill({ course, onClick }) {
  const s = STATUS_BADGE[course?.status] || STATUS_BADGE.pending;
  return (
    <button
      type="button"
      onClick={() => onClick(course.code)}
      className="w-full text-left rounded-xl p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-cyan-400 dark:hover:border-cyan-400/70 transition shadow-2xs"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold text-[#182B49] dark:text-white">
          {course.code}
        </span>
        <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded border ${s.cls}`}>
          {s.label}
        </span>
      </div>
      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
        {course.title}
      </div>
    </button>
  );
}

export default function PrerequisiteTab({
  prerequisiteAnalysis,
  riskFilter,
  onRiskFilterChange,
  onJumpToSemester,
}) {
  const [riskSearch, setRiskSearch] = useState('');
  const [selectedCourseCode, setSelectedCourseCode] = useState('EEE 201');

  const filteredRiskCourses = useMemo(() => {
    const q = riskSearch.trim().toLowerCase();
    return prerequisiteAnalysis.analyzedCourses.filter((c) => {
      const matchesSearch =
        !q || c.code.toLowerCase().includes(q) || c.title.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (riskFilter === 'critical') return c.tier.key === 'critical';
      if (riskFilter === 'high') return c.tier.key === 'critical' || c.tier.key === 'high';
      if (riskFilter === 'blocked') return c.blockedBy.length > 0 || c.isFailed;
      return true;
    });
  }, [prerequisiteAnalysis.analyzedCourses, riskSearch, riskFilter]);

  const inspectedCourse =
    prerequisiteAnalysis.courseMap[selectedCourseCode]
      ? prerequisiteAnalysis.analyzedCourses.find((c) => c.code === selectedCourseCode)
      : prerequisiteAnalysis.analyzedCourses[0];

  const prereqNodes = (inspectedCourse?.effectivePrereqs || [])
    .map((code) => prerequisiteAnalysis.analyzedCourses.find((c) => c.code === code))
    .filter(Boolean);

  const directNodes = (inspectedCourse?.directDependents || [])
    .map((code) => prerequisiteAnalysis.analyzedCourses.find((c) => c.code === code))
    .filter(Boolean);

  const inspectedStatus = STATUS_BADGE[inspectedCourse?.status] || STATUS_BADGE.pending;

  return (
    <div className="space-y-5">
      {/* Visual 3-Column Prerequisite Flow Map */}
      {inspectedCourse && (
        <div className="relative overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-500 via-cyan-500 to-emerald-500" />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                Interactive Dependency Flow
              </div>
              <h2 className="text-base font-bold text-[#182B49] dark:text-white">
                {inspectedCourse.code} — {inspectedCourse.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onJumpToSemester(inspectedCourse.semesterId)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 dark:border-slate-700 transition self-start sm:self-auto"
            >
              <span>Open {inspectedCourse.semesterLabel}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-11 gap-3 items-center">
            {/* Column 1: Prerequisites */}
            <div className="lg:col-span-3 rounded-xl bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3 space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Prerequisites ({prereqNodes.length})
              </div>
              {prereqNodes.length === 0 ? (
                <p className="text-xs text-slate-500 py-2">
                  {inspectedCourse.waivedPrereqs?.length > 0
                    ? `100L waived for DE (${inspectedCourse.waivedPrereqs.join(', ')})`
                    : 'No prerequisite required.'}
                </p>
              ) : (
                <div className="space-y-1.5">
                  {prereqNodes.map((n) => (
                    <NodePill key={n.code} course={n} onClick={setSelectedCourseCode} />
                  ))}
                </div>
              )}
            </div>

            {/* Connector 1 */}
            <div className="lg:col-span-1 flex justify-center text-slate-400 dark:text-slate-600">
              <ArrowDown className="w-5 h-5 lg:hidden" />
              <ArrowRight className="w-5 h-5 hidden lg:block" />
            </div>

            {/* Column 2: Selected Center Course */}
            <div className="lg:col-span-3 rounded-2xl p-4 bg-gradient-to-br from-cyan-50 via-white to-violet-50 dark:from-cyan-950/50 dark:via-slate-900 dark:to-violet-950/50 border-2 border-cyan-400/70 dark:border-cyan-400/50 shadow-sm space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${inspectedStatus.cls}`}>
                  {inspectedStatus.label}
                </span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${inspectedCourse.tier.badge}`}>
                  {inspectedCourse.tier.label}
                </span>
              </div>
              <div>
                <div className="font-mono text-lg font-extrabold text-[#182B49] dark:text-white">
                  {inspectedCourse.code}
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-300 leading-snug">
                  {inspectedCourse.title}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  {inspectedCourse.semesterLabel} · {inspectedCourse.units}u
                </div>
              </div>
              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/70 flex items-center justify-between text-[11px]">
                <span className="text-slate-500 dark:text-slate-400">Total ripple</span>
                <span className="font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                  {inspectedCourse.downstream.length} courses · {inspectedCourse.downstreamUnits}u
                </span>
              </div>
            </div>

            {/* Connector 2 */}
            <div className="lg:col-span-1 flex justify-center text-slate-400 dark:text-slate-600">
              <ArrowDown className="w-5 h-5 lg:hidden" />
              <ArrowRight className="w-5 h-5 hidden lg:block" />
            </div>

            {/* Column 3: Direct Unlocks */}
            <div className="lg:col-span-3 rounded-xl bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3 space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Directly Unlocks ({directNodes.length})
              </div>
              {directNodes.length === 0 ? (
                <p className="text-xs text-slate-500 py-2">
                  Terminal course — blocks no future course.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {directNodes.map((n) => (
                    <NodePill key={n.code} course={n} onClick={setSelectedCourseCode} />
                  ))}
                </div>
              )}
            </div>
          </div>

          {inspectedCourse.blockedBy.length > 0 && (
            <div className="mt-4 rounded-xl bg-red-50 border border-red-200 dark:bg-red-500/10 dark:border-red-500/30 p-3 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Blocked Warning:</strong> Unresolved carryover in{' '}
                <strong>{inspectedCourse.blockedBy.join(', ')}</strong> prevents registering{' '}
                <strong>{inspectedCourse.code}</strong> until cleared via retake.
              </span>
            </div>
          )}

          {inspectedCourse.downstream.length > directNodes.length && (
            <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
                Full downstream chain:
              </span>
              {inspectedCourse.downstream.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setSelectedCourseCode(code)}
                  className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 hover:border-cyan-400 dark:bg-slate-950 dark:border-slate-700 dark:text-slate-300 dark:hover:border-cyan-400 transition"
                >
                  {code}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Search + Filterable Risk List */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={riskSearch}
              onChange={(e) => setRiskSearch(e.target.value)}
              placeholder="Search course code or title (e.g. EEE 201, CPE 303)..."
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {[
              { id: 'all', label: 'All' },
              { id: 'critical', label: `Critical (${prerequisiteAnalysis.criticalCount})` },
              { id: 'high', label: 'High+' },
              { id: 'blocked', label: `Carryover (${prerequisiteAnalysis.blockedCount + prerequisiteAnalysis.failedCount})` },
            ].map((flt) => (
              <button
                key={flt.id}
                type="button"
                onClick={() => onRiskFilterChange(flt.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  riskFilter === flt.id
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/40 dark:text-emerald-300'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {flt.label}
              </button>
            ))}
          </div>
        </div>

        {filteredRiskCourses.length === 0 ? (
          <div className="rounded-2xl bg-white/95 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No courses match your current filter.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[420px] overflow-y-auto pr-1">
            {filteredRiskCourses.map((course) => {
              const selected = inspectedCourse?.code === course.code;
              const sBadge = STATUS_BADGE[course.status] || STATUS_BADGE.pending;
              return (
                <button
                  key={course.code}
                  type="button"
                  onClick={() => setSelectedCourseCode(course.code)}
                  className={`text-left p-3.5 rounded-xl border transition bg-white/95 dark:bg-slate-900 shadow-2xs space-y-2 ${
                    selected
                      ? 'border-cyan-500 ring-2 ring-cyan-500/25'
                      : course.isFailed
                      ? 'border-red-300 dark:border-red-500/50'
                      : course.tier.border
                  } hover:border-cyan-400`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono font-bold text-sm text-[#182B49] dark:text-white">
                        {course.code}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {course.semesterLabel} · {course.units}u
                      </div>
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${course.tier.badge}`}>
                      {course.tier.label} · {course.downstream.length}
                    </span>
                  </div>
                  <div className="text-xs text-slate-700 dark:text-slate-300 line-clamp-1">
                    {course.title}
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded border ${sBadge.cls}`}>
                      {course.status === 'passed' || course.status === 'cleared' ? (
                        <CheckCircle2 className="w-2.5 h-2.5" />
                      ) : course.status === 'failed' || course.status === 'blocked' ? (
                        <ShieldAlert className="w-2.5 h-2.5" />
                      ) : (
                        <Clock className="w-2.5 h-2.5" />
                      )}
                      {sBadge.label}
                    </span>
                    <span className="text-[10px] text-slate-500 tabular-nums">
                      {course.downstreamUnits}u at risk
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}