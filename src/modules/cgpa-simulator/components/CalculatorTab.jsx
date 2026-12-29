import { useState } from 'react';
import {
  Plus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  CornerDownRight,
  Info,
  FlaskConical,
} from 'lucide-react';
import { GRADE_KEYS, GRADE_POINTS, GRADE_PILL_STYLES, isValidGrade } from '../utils';

export default function CalculatorTab({
  semestersWithCustom,
  activeSemester,
  selectedSemesterId,
  onSelectSemester,
  grades,
  retakes,
  stats,
  analyzedMap,
  retakePolicy,
  isComparing,
  canCompare,
  onToggleCompare,
  onGradeChange,
  onRetakeChange,
  onQuickFillSemester,
  onUnitChange,
  onAddCustomCourse,
  onRemoveCustomCourse,
}) {
  const [newCode, setNewCode] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newUnits, setNewUnits] = useState('2');
  const [formError, setFormError] = useState('');

  const activeSemStats = stats.semesterStats[activeSemester.id] || {
    completedUnits: 0,
    plannedUnits: 0,
    attemptedUnits: 0,
    gpa: null,
  };

  function handleSubmitCustom(e) {
    e.preventDefault();
    const err = onAddCustomCourse({
      code: newCode,
      title: newTitle,
      units: newUnits,
      semesterId: activeSemester.id,
    });
    if (err) {
      setFormError(err);
      return;
    }
    setNewCode('');
    setNewTitle('');
    setNewUnits('2');
    setFormError('');
  }

  return (
    <div className="space-y-4">
      {/* Subtle tip */}
      <div className="rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 px-4 py-2.5 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400">
        <Info className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
        <span>
          Tap a grade pill once to set it, tap again to clear. Click any course&apos;s unit box to match your handbook.
          Marking an <strong>F</strong> opens a <strong>Log Retake</strong> row ({retakePolicy === 'keep' ? 'original F stays in CGPA denominator' : 'retake replaces the F in CGPA'}).
        </span>
      </div>

      {/* Semester Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1.5">
        {semestersWithCustom.map((sem) => {
          const sStat = stats.semesterStats[sem.id];
          const isSelected = sem.id === selectedSemesterId;
          return (
            <button
              key={sem.id}
              type="button"
              onClick={() => onSelectSemester(sem.id)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-medium whitespace-nowrap transition shrink-0 ${
                isSelected
                  ? 'bg-gradient-to-r from-emerald-500/15 to-cyan-500/15 border-emerald-400/70 text-[#182B49] dark:from-emerald-500/20 dark:to-cyan-500/20 dark:border-emerald-400/50 dark:text-white shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:bg-slate-900/80 dark:border-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <div className="font-semibold">
                {sem.level} · S{sem.semester}
              </div>
              <div
                className={`text-[10px] mt-0.5 tabular-nums ${
                  sStat?.gpa !== null
                    ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {sStat?.gpa !== null ? `GPA ${sStat.gpa.toFixed(2)}` : `${sStat?.plannedUnits || 0} units`}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Semester Table */}
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/40">
          <div>
            <h2 className="font-bold text-[#182B49] dark:text-white">{activeSemester.title}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Semester GPA:{' '}
              <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {activeSemStats.gpa !== null ? activeSemStats.gpa.toFixed(2) : '—'}
              </span>{' '}
              · {activeSemStats.completedUnits} / {activeSemStats.plannedUnits} units graded
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {canCompare && (
              <button
                type="button"
                onClick={onToggleCompare}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition active:scale-95 ${
                  isComparing
                    ? 'bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white border-violet-500 shadow-sm shadow-violet-500/25'
                    : 'bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/35 dark:hover:bg-violet-500/25'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span className="sm:hidden">{isComparing ? 'Comparing' : 'Compare'}</span>
                <span className="hidden sm:inline">
                  {isComparing ? 'Comparing Changes' : 'Compare Changes'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onQuickFillSemester('A')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30 dark:hover:bg-emerald-500/25 transition"
            >
              Fill All A
            </button>
            <button
              type="button"
              onClick={() => onQuickFillSemester('B')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30 dark:hover:bg-sky-500/25 transition"
            >
              Fill All B
            </button>
            <button
              type="button"
              onClick={() => onQuickFillSemester('')}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700 transition"
            >
              Clear Sem
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-950/70 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Course</th>
                <th className="px-3 py-3 text-center">Units</th>
                <th className="px-3 py-3 text-center hidden md:table-cell">Leverage</th>
                <th className="px-4 py-3">Grade (1-Tap)</th>
                <th className="px-4 py-3 text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {activeSemester.courses.map((course) => {
                const grade = grades[course.code] || '';
                const retake = retakes[course.code] || '';
                const hasGrade = isValidGrade(grade);
                const hasRetake = grade === 'F' && isValidGrade(retake);
                const analysis = analyzedMap[course.code];

                const qp = !hasGrade
                  ? null
                  : hasRetake && retakePolicy === 'replace'
                  ? GRADE_POINTS[retake] * course.units
                  : GRADE_POINTS[grade] * course.units;

                const denom =
                  stats.attemptedUnits > 0
                    ? hasGrade
                      ? stats.attemptedUnits
                      : stats.attemptedUnits + course.units
                    : activeSemStats.plannedUnits || 1;
                const leverage = course.units / denom;

                return (
                  <tr
                    key={course.code}
                    className={`transition align-top ${
                      grade === 'F' && (!hasRetake || retake === 'F')
                        ? 'bg-red-50/40 dark:bg-red-950/20'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/35'
                    }`}
                  >
                    {/* Course code + title + inline status / retake drawer */}
                    <td className="px-4 py-3.5 min-w-[210px]">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-[#182B49] dark:text-white">
                          {course.code}
                        </span>
                        {analysis && analysis.downstream.length >= 4 && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-red-50 text-red-700 border border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30">
                            Critical
                          </span>
                        )}
                        {course.isCustom && (
                          <button
                            type="button"
                            onClick={() => onRemoveCustomCourse(course.code)}
                            title="Remove custom course"
                            className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-0.5">
                        {course.title}
                      </div>

                      {analysis?.blockedBy?.length > 0 && (
                        <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-red-700 bg-red-50 border border-red-200 dark:text-red-300 dark:bg-red-500/15 dark:border-red-500/30 px-2 py-0.5 rounded-md">
                          <AlertTriangle className="w-3 h-3 shrink-0" />
                          <span>Blocked by {analysis.blockedBy.join(', ')}</span>
                        </div>
                      )}

                      {/* Retake sub-row when grade is F */}
                      {grade === 'F' && (
                        <div className="mt-2.5 p-2.5 rounded-xl bg-white dark:bg-slate-950/90 border border-red-200/80 dark:border-red-500/30 space-y-2">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="inline-flex items-center gap-1 font-semibold text-red-700 dark:text-red-300">
                              <CornerDownRight className="w-3.5 h-3.5" />
                              Log Retake Attempt
                            </span>
                            {hasRetake && (
                              <button
                                type="button"
                                onClick={() => onRetakeChange(course.code, '')}
                                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 inline-flex items-center gap-1"
                              >
                                <RotateCcw className="w-3 h-3" />
                                Clear
                              </button>
                            )}
                          </div>
                          <div className="flex items-center gap-1 flex-wrap">
                            {GRADE_KEYS.map((rk) => {
                              const active = retake === rk;
                              const pStyle = GRADE_PILL_STYLES[rk];
                              return (
                                <button
                                  key={rk}
                                  type="button"
                                  onClick={() => onRetakeChange(course.code, active ? '' : rk)}
                                  className={`w-7 h-7 rounded-md text-xs font-bold border transition active:scale-95 ${
                                    active ? pStyle.active : pStyle.idle
                                  }`}
                                >
                                  {rk}
                                </button>
                              );
                            })}
                            {hasRetake && retake !== 'F' && (
                              <span className="ml-1 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                                <CheckCircle2 className="w-3 h-3" />
                                Unlocks chain
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </td>

                    {/* Inline Editable Units */}
                    <td className="px-3 py-3.5 text-center">
                      <div className="inline-flex flex-col items-center gap-0.5">
                        <input
                          type="number"
                          min="1"
                          max="12"
                          value={course.units}
                          onChange={(e) => onUnitChange(course.code, e.target.value, course.baseUnits)}
                          aria-label={`Credit units for ${course.code}`}
                          className={`w-12 text-center rounded-lg py-1 text-xs font-bold tabular-nums border focus:outline-none focus:ring-2 focus:ring-cyan-500/25 ${
                            course.isOverridden
                              ? 'bg-amber-50 border-amber-300 text-amber-900 dark:bg-amber-500/15 dark:border-amber-500/40 dark:text-amber-300'
                              : 'bg-slate-50 border-slate-200 text-slate-800 dark:bg-slate-950 dark:border-slate-700 dark:text-slate-200'
                          }`}
                        />
                        {course.isOverridden && (
                          <span className="text-[9px] text-amber-600 dark:text-amber-400">
                            edited
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Credit-Unit Leverage */}
                    <td className="px-3 py-3.5 text-center hidden md:table-cell">
                      <span
                        title="CGPA shift for each +1 letter grade on this course"
                        className="inline-block text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-800 tabular-nums"
                      >
                        ±{leverage.toFixed(2)}
                      </span>
                    </td>

                    {/* One-Tap Grade Pills */}
                    <td className="px-4 py-3.5 min-w-[235px]">
                      <div className="flex items-center gap-1.5">
                        {GRADE_KEYS.map((gk) => {
                          const active = grade === gk;
                          const style = GRADE_PILL_STYLES[gk];
                          return (
                            <button
                              key={gk}
                              type="button"
                              onClick={() => onGradeChange(course.code, active ? '' : gk)}
                              title={`${gk} = ${GRADE_POINTS[gk]}.0 pts`}
                              aria-label={`Set ${course.code} grade to ${gk}`}
                              className={`w-8 h-8 rounded-lg text-xs font-extrabold border transition active:scale-95 ${
                                active ? style.active : style.idle
                              }`}
                            >
                              {gk}
                            </button>
                          );
                        })}
                      </div>
                    </td>

                    {/* Quality Points */}
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums whitespace-nowrap">
                      {qp !== null ? (
                        <div>
                          <div className="font-bold text-[#182B49] dark:text-slate-100">
                            {qp}
                          </div>
                          {hasRetake && retakePolicy === 'keep' && (
                            <div className="text-[10px] text-teal-600 dark:text-teal-400">
                              +{GRADE_POINTS[retake] * course.units} retake
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-600">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Custom Course / Elective */}
      <form
        onSubmit={handleSubmitCustom}
        className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 space-y-3 shadow-sm"
      >
        <div className="text-sm font-bold text-[#182B49] dark:text-white flex items-center gap-2">
          <Plus className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>
            Add Custom Course or Elective ({activeSemester.level} S{activeSemester.semester})
          </span>
        </div>
        <div className="grid sm:grid-cols-12 gap-2.5">
          <input
            type="text"
            placeholder="Code (e.g. CPE 514)"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
            className="sm:col-span-3 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-cyan-500"
          />
          <input
            type="text"
            placeholder="Course title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="sm:col-span-6 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-cyan-500"
          />
          <input
            type="number"
            min="1"
            max="12"
            value={newUnits}
            onChange={(e) => setNewUnits(e.target.value)}
            aria-label="Credit units"
            className="sm:col-span-1 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-cyan-500"
          />
          <button
            type="submit"
            className="sm:col-span-2 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:brightness-105 text-white dark:text-slate-950 font-semibold rounded-xl px-3 py-2 text-sm shadow-sm transition active:scale-95"
          >
            Add
          </button>
        </div>
        {formError && <p className="text-xs text-red-600 dark:text-red-400">{formError}</p>}
      </form>
    </div>
  );
}