import { useState } from 'react';
import {
  Plus,
  Trash2,
  DownloadCloud,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { GRADE_PILL_COLOR, SPLIT_PRESETS, formatScore } from '../utils';

export default function CourseEntryList({
  analyzedCourses,
  scale,
  curriculumSemesters,
  onUpdateCourse,
  onRemoveCourse,
  onAddCourse,
  onLoadSemester,
  onApplySplitAll,
  onClearAllCa,
}) {
  const [selectedSemId, setSelectedSemId] = useState(
    curriculumSemesters[0]?.id || ''
  );
  const [newCode, setNewCode] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newUnits, setNewUnits] = useState('3');
  const [newCaMax, setNewCaMax] = useState(30);
  const [formError, setFormError] = useState('');

  const targetGrades = scale.grades.filter((g) => g.pts > 0);

  function handleAddSubmit(e) {
    e.preventDefault();
    const err = onAddCourse({
      code: newCode,
      title: newTitle,
      units: newUnits,
      caMax: newCaMax,
    });
    if (err) {
      setFormError(err);
      return;
    }
    setNewCode('');
    setNewTitle('');
    setNewUnits('3');
    setFormError('');
  }

  return (
    <div className="space-y-4">
      {/* Quick Load + Bulk Split Bar */}
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Quick Load Semester:
          </span>
          <select
            value={selectedSemId}
            onChange={(e) => setSelectedSemId(e.target.value)}
            aria-label="Select curriculum semester"
            className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
          >
            {curriculumSemesters.map((sem) => (
              <option key={sem.id} value={sem.id}>
                {sem.level} · S{sem.semester} ({sem.courses.length} courses)
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onLoadSemester(selectedSemId)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-indigo-600 text-white hover:brightness-105 shadow-xs transition active:scale-95"
          >
            <DownloadCloud className="w-3.5 h-3.5" />
            Load Courses
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Set all splits:
          </span>
          {SPLIT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplySplitAll(preset.caMax)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 dark:border-slate-700 transition"
            >
              {preset.label}
            </button>
          ))}
          {analyzedCourses.some((c) => c.hasCa) && (
            <button
              type="button"
              onClick={onClearAllCa}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white text-slate-600 border border-slate-200 hover:text-red-600 hover:border-red-300 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-700 dark:hover:text-red-400 dark:hover:border-red-500/40 transition"
            >
              <RotateCcw className="w-3 h-3" />
              Clear CA
            </button>
          )}
        </div>
      </div>

      {/* Info Hint */}
      <div className="rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 px-4 py-2.5 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400">
        <Info className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
        <span>
          Enter each course&apos;s raw CA score (decimals like <strong>21.5</strong> work too).
          Pick your split (<strong>30/70</strong> or <strong>40/60</strong>) and tap your target grade to see the exact exam score required.
        </span>
      </div>

      {/* Course Table */}
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-sm">
        {analyzedCourses.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No courses loaded yet. Pick a semester above, click <strong>Load Demo</strong>, or add a course below.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-950/70 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-3 py-3 text-center">Units</th>
                  <th className="px-3 py-3 text-center">Split</th>
                  <th className="px-3 py-3 text-center">CA Score</th>
                  <th className="px-3 py-3">Target</th>
                  <th className="px-4 py-3 text-right">Exam Needed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {analyzedCourses.map((c) => (
                  <tr
                    key={c.id}
                    className={`transition align-middle ${
                      c.passDanger || c.passImpossible
                        ? 'bg-red-50/45 dark:bg-red-950/20'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/35'
                    }`}
                  >
                    {/* Course Name */}
                    <td className="px-4 py-3.5 min-w-[200px]">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-[#182B49] dark:text-white">
                          {c.code}
                        </span>
                        {c.downstreamCount >= 4 && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-violet-50 text-violet-700 border border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30">
                            Unlocks {c.downstreamCount}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => onRemoveCourse(c.id)}
                          title={`Remove ${c.code}`}
                          className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition ml-auto sm:ml-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        {c.title}
                      </div>
                    </td>

                    {/* Units */}
                    <td className="px-3 py-3.5 text-center">
                      <input
                        type="number"
                        min="1"
                        max="12"
                        value={c.units}
                        onChange={(e) =>
                          onUpdateCourse(c.id, {
                            units: Math.min(12, Math.max(1, parseInt(e.target.value, 10) || 1)),
                          })
                        }
                        aria-label={`Units for ${c.code}`}
                        className="w-12 text-center rounded-lg py-1 text-xs font-bold tabular-nums bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-950 dark:border-slate-700 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
                      />
                    </td>

                    {/* CA / Exam Split Toggle */}
                    <td className="px-3 py-3.5 text-center">
                      <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-950 p-0.5 border border-slate-200 dark:border-slate-800 text-[11px]">
                        {SPLIT_PRESETS.map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => onUpdateCourse(c.id, { caMax: preset.caMax })}
                            className={`px-2 py-1 rounded-md font-semibold transition whitespace-nowrap ${
                              c.caMax === preset.caMax
                                ? 'bg-white text-cyan-700 shadow-2xs dark:bg-cyan-500/20 dark:text-cyan-300'
                                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                            }`}
                          >
                            {preset.label.replace(/\s/g, '')}
                          </button>
                        ))}
                      </div>
                    </td>

                    {/* CA Score Input */}
                    <td className="px-3 py-3.5 text-center">
                      <div className="inline-flex items-center gap-1">
                        <input
                          type="text"
                          inputMode="decimal"
                          placeholder="—"
                          value={c.rawCaScore}
                          onChange={(e) =>
                            onUpdateCourse(c.id, { caScore: e.target.value })
                          }
                          aria-label={`CA score for ${c.code}`}
                          className="w-16 text-center rounded-lg py-1.5 text-xs font-bold tabular-nums bg-white border border-slate-300 text-[#182B49] dark:bg-slate-950 dark:border-slate-700 dark:text-white focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                        />
                        <span className="text-[11px] font-mono text-slate-400">
                          /{c.caMax}
                        </span>
                      </div>
                    </td>

                    {/* Target Grade Pills */}
                    <td className="px-3 py-3.5 min-w-[175px]">
                      <div className="flex items-center gap-1">
                        {targetGrades.map((g) => {
                          const active = c.targetObj.label === g.label;
                          const style = GRADE_PILL_COLOR[g.label];
                          return (
                            <button
                              key={g.label}
                              type="button"
                              onClick={() =>
                                onUpdateCourse(c.id, { targetGrade: g.label })
                              }
                              title={`Target ${g.label} (${g.min}+)`}
                              className={`w-7 h-7 rounded-md text-xs font-extrabold border transition active:scale-95 ${
                                active ? style.active : style.idle
                              }`}
                            >
                              {g.label}
                            </button>
                          );
                        })}
                      </div>
                    </td>

                    {/* Needed Exam Score Output */}
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      {!c.hasCa ? (
                        <span className="text-xs text-slate-400">Enter CA</span>
                      ) : c.statusKey === 'secured' ? (
                        <div className="inline-flex flex-col items-end gap-0.5">
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 dark:text-teal-300">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Secured
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {c.targetObj.label} locked in
                          </span>
                        </div>
                      ) : c.statusKey === 'impossible' ? (
                        <div className="inline-flex flex-col items-end gap-0.5">
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600 dark:text-red-400">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Out of reach
                          </span>
                          <span className="text-[10px] text-slate-500">
                            Best: {c.bestPossibleGrade.label} (max {formatScore(c.maxTotal)})
                          </span>
                        </div>
                      ) : (
                        <div className="inline-flex flex-col items-end gap-0.5">
                          <span className="font-mono text-sm font-extrabold text-[#182B49] dark:text-white tabular-nums">
                            {formatScore(c.neededForTarget)}/{c.examMax}
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 ml-1">
                              ({Math.round(c.neededForTargetPct)}%)
                            </span>
                          </span>
                          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${c.status.badge}`}>
                            {c.status.label}
                          </span>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Custom Course Form */}
      <form
        onSubmit={handleAddSubmit}
        className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 space-y-3 shadow-sm"
      >
        <div className="text-sm font-bold text-[#182B49] dark:text-white flex items-center gap-2">
          <Plus className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Add Course or Carryover</span>
        </div>
        <div className="grid sm:grid-cols-12 gap-2.5">
          <input
            type="text"
            placeholder="Code (e.g. CPE 303)"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
            className="sm:col-span-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
          <input
            type="text"
            placeholder="Course title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="sm:col-span-5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
          <input
            type="number"
            min="1"
            max="12"
            value={newUnits}
            onChange={(e) => setNewUnits(e.target.value)}
            aria-label="Credit units"
            className="sm:col-span-1 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-2 py-2 text-sm text-center text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
          />
          <select
            value={newCaMax}
            onChange={(e) => setNewCaMax(Number(e.target.value))}
            aria-label="CA/Exam split"
            className="sm:col-span-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
          >
            <option value={30}>30 / 70 Split</option>
            <option value={40}>40 / 60 Split</option>
          </select>
          <button
            type="submit"
            className="sm:col-span-2 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:brightness-105 text-white dark:text-slate-950 font-semibold rounded-xl px-3 py-2 text-sm shadow-sm transition active:scale-95"
          >
            Add
          </button>
        </div>
        {formError && (
          <p className="text-xs text-red-600 dark:text-red-400">{formError}</p>
        )}
      </form>
    </div>
  );
}