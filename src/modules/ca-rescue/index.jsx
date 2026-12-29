import { useState, useMemo, useEffect } from 'react';
import {
  LifeBuoy,
  SlidersHorizontal,
  ShieldAlert,
  Sparkles,
  RotateCcw,
  Copy,
  Check,
} from 'lucide-react';
import curriculumData from '../../data/curriculum.json';
import {
  STORAGE_KEY,
  GRADE_SCALES,
  DEMO_COURSES,
  readStorage,
  writeStorage,
  getScale,
  buildDownstreamMap,
  analyzeAll,
  buildCopySummary,
} from './utils';
import RescueKpiHeader from './components/RescueKpiHeader';
import ScoreStackedChart from './components/ScoreStackedChart';
import CourseEntryList from './components/CourseEntryList';
import RiskRankingTab from './components/RiskRankingTab';

function loadInitialState() {
  const saved = readStorage(STORAGE_KEY, null);
  if (saved && typeof saved === 'object' && Array.isArray(saved.courses)) {
    return {
      courses: saved.courses,
      scaleId: saved.scaleId === 'no_e' ? 'no_e' : 'standard',
      simExamPct: Number.isFinite(Number(saved.simExamPct))
        ? Math.min(100, Math.max(0, Number(saved.simExamPct)))
        : 70,
    };
  }
  return {
    courses: [],
    scaleId: 'standard',
    simExamPct: 70,
  };
}

export default function CaRescue() {
  const [activeTab, setActiveTab] = useState('courses');
  const [savedState, setSavedState] = useState(loadInitialState);
  const [demoState, setDemoState] = useState(null);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);

  const isDemo = Boolean(demoState);
  const activeState = isDemo ? demoState : savedState;

  useEffect(() => {
    writeStorage(STORAGE_KEY, savedState);
  }, [savedState]);

  const downstreamMap = useMemo(() => buildDownstreamMap(curriculumData), []);
  const scale = getScale(activeState.scaleId);

  const { analyzedCourses, riskRanked, summary } = useMemo(
    () =>
      analyzeAll({
        courses: activeState.courses,
        scale,
        downstreamMap,
        simExamPct: activeState.simExamPct,
      }),
    [activeState.courses, scale, downstreamMap, activeState.simExamPct]
  );

  function flashToast(message, type = 'success') {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 2800);
  }

  function updateState(updater) {
    if (isDemo) setDemoState((prev) => updater(prev));
    else setSavedState((prev) => updater(prev));
  }

  function handleScaleChange(scaleId) {
    updateState((prev) => ({ ...prev, scaleId }));
  }

  function handleSimExamPctChange(simExamPct) {
    updateState((prev) => ({ ...prev, simExamPct }));
  }

  function handleUpdateCourse(id, patch) {
    updateState((prev) => ({
      ...prev,
      courses: prev.courses.map((course) => {
        if (course.id !== id) return course;
        const next = { ...course, ...patch };
        if (patch.caMax !== undefined) {
          const newMax = Number(patch.caMax) === 40 ? 40 : 30;
          next.caMax = newMax;
          const rawStr = String(next.caScore ?? '').trim();
          const parsed = Number(rawStr);
          if (rawStr !== '' && rawStr !== '.' && Number.isFinite(parsed)) {
            if (parsed > newMax) next.caScore = String(newMax);
            else if (parsed < 0) next.caScore = '0';
          }
        }
        if (patch.caScore !== undefined) {
          const raw = String(patch.caScore).trim();
          if (raw === '') {
            next.caScore = '';
          } else if (/^\d*\.?\d*$/.test(raw)) {
            if (raw === '.') {
              next.caScore = raw;
            } else {
              const parsed = Number(raw);
              if (Number.isFinite(parsed)) {
                next.caScore = parsed > next.caMax ? String(next.caMax) : raw;
              }
            }
          } else {
            next.caScore = course.caScore;
          }
        }
        return next;
      }),
    }));
  }

  function handleRemoveCourse(id) {
    updateState((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== id),
    }));
  }

  function handleAddCourse({ code, title, units, caMax }) {
    const cleanCode = code.trim().toUpperCase();
    const cleanTitle = title.trim();
    const parsedUnits = parseInt(units, 10);
    if (!cleanCode || !cleanTitle) return 'Enter both a course code and title.';
    if (Number.isNaN(parsedUnits) || parsedUnits < 1 || parsedUnits > 12) {
      return 'Credit units must be between 1 and 12.';
    }
    if (activeState.courses.some((c) => c.code.toUpperCase() === cleanCode)) {
      return `${cleanCode} is already in your list.`;
    }
    updateState((prev) => ({
      ...prev,
      courses: [
        ...prev.courses,
        {
          id: `${cleanCode}-${Date.now()}`,
          code: cleanCode,
          title: cleanTitle,
          units: parsedUnits,
          caMax: Number(caMax) === 40 ? 40 : 30,
          caScore: '',
          targetGrade: 'A',
        },
      ],
    }));
    flashToast(`Added ${cleanCode}`);
    return '';
  }

  function handleLoadSemester(semesterId) {
    const sem = curriculumData.semesters.find((s) => s.id === semesterId);
    if (!sem) return;

    const hasSavedCa = savedState.courses.some(
      (c) => String(c.caScore ?? '').trim() !== ''
    );
    if (
      hasSavedCa &&
      !window.confirm(
        `Replace your saved courses and entered CA scores with ${sem.level} S${sem.semester}?`
      )
    ) {
      return;
    }

    const loaded = sem.courses.map((c, idx) => ({
      id: `${c.code}-${Date.now()}-${idx}`,
      code: c.code,
      title: c.title,
      units: c.units,
      caMax: 30,
      caScore: '',
      targetGrade: 'A',
    }));
    setDemoState(null);
    setSavedState((prev) => ({ ...prev, courses: loaded }));
    setActiveTab('courses');
    flashToast(`Loaded ${loaded.length} courses from ${sem.level} S${sem.semester}`);
  }

  function handleApplySplitAll(caMax) {
    updateState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => {
        const rawStr = String(c.caScore ?? '').trim();
        const num = Number(rawStr);
        let nextScore = '';
        if (rawStr === '.') {
          nextScore = '.';
        } else if (rawStr !== '' && Number.isFinite(num)) {
          nextScore =
            num > caMax ? String(caMax) : num < 0 ? '0' : rawStr;
        }
        return {
          ...c,
          caMax,
          caScore: nextScore,
        };
      }),
    }));
    flashToast(`All courses set to ${caMax}/${100 - caMax}`, 'info');
  }

  function handleClearAllCa() {
    updateState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => ({ ...c, caScore: '' })),
    }));
    flashToast('CA scores cleared', 'info');
  }

  function handleToggleDemo() {
    if (isDemo) {
      setDemoState(null);
      flashToast('Restored your saved courses');
    } else {
      setDemoState({
        courses: DEMO_COURSES.map((c) => ({ ...c })),
        scaleId: savedState.scaleId,
        simExamPct: 70,
      });
      flashToast('Demo semester loaded', 'info');
    }
  }

  function handleResetAll() {
    if (isDemo) {
      setDemoState((prev) => ({ ...prev, courses: [] }));
      flashToast('Demo courses cleared', 'info');
      return;
    }
    setSavedState((prev) => ({ ...prev, courses: [] }));
    flashToast('Course list cleared', 'info');
  }

  async function handleCopyPlan() {
    if (activeState.courses.length === 0) return;
    try {
      await navigator.clipboard.writeText(buildCopySummary(riskRanked, scale, summary));
      setCopied(true);
      flashToast('Rescue plan copied');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      flashToast('Could not access clipboard', 'error');
    }
  }

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-700 bg-cyan-50 border border-cyan-200 dark:text-cyan-300 dark:bg-cyan-500/15 dark:border-cyan-500/30 px-2.5 py-1 rounded-full mb-2">
              <LifeBuoy className="w-3.5 h-3.5" />
              <span>Exam Prep · 30/70 & 40/60 Splits</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#182B49] dark:text-white tracking-tight">
              CA-to-Exam Score Rescue Calculator
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
              Find the exact exam score needed for every target grade, spot carryover danger early, and prioritize courses that unlock downstream chains.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleDemo}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition active:scale-95 ${
                isDemo
                  ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                  : 'bg-white text-amber-800 border-amber-200 hover:bg-amber-50 dark:bg-slate-900 dark:text-amber-300 dark:border-amber-500/35 dark:hover:bg-amber-500/15'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isDemo ? 'Exit Demo' : 'Load Demo'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyPlan}
              disabled={activeState.courses.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border bg-gradient-to-r from-cyan-500 to-indigo-600 text-white border-cyan-500/50 hover:brightness-105 disabled:opacity-45 disabled:cursor-not-allowed shadow-sm transition active:scale-95"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Plan'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetAll}
              title="Reset list"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-medium border bg-white text-slate-600 border-slate-200 hover:text-red-600 hover:border-red-300 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-700 dark:hover:text-red-400 dark:hover:border-red-500/40 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>

        {/* Scale Switch + Toast */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs shadow-2xs">
            <span className="px-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Scale
            </span>
            {Object.values(GRADE_SCALES).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleScaleChange(s.id)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                  activeState.scaleId === s.id
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/35'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 border border-transparent'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {toast && (
            <div
              className={`ml-auto text-xs font-semibold px-3 py-1.5 rounded-full border ${
                toast.type === 'error'
                  ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/35'
                  : toast.type === 'info'
                  ? 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/35'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/35'
              }`}
            >
              {toast.message}
            </div>
          )}
        </div>
      </div>

      {/* Demo Banner */}
      {isDemo && (
        <div className="rounded-2xl bg-amber-50 border border-amber-300/90 dark:bg-amber-500/10 dark:border-amber-500/35 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              <strong>Demo Active (200L S1 Sample)</strong> — Your real saved courses remain untouched in the background.
            </span>
          </div>
          <button
            type="button"
            onClick={handleToggleDemo}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-200/80 hover:bg-amber-300/80 text-amber-950 dark:bg-amber-500/25 dark:hover:bg-amber-500/35 dark:text-amber-100 transition shrink-0"
          >
            Exit Demo
          </button>
        </div>
      )}

      {/* Top KPI Cards */}
      <RescueKpiHeader
        summary={summary}
        simExamPct={activeState.simExamPct}
        onSimExamPctChange={handleSimExamPctChange}
      />

      {/* Stacked Target Bars */}
      <ScoreStackedChart analyzedCourses={analyzedCourses} scale={scale} />

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'courses', label: 'Course CA Input', icon: SlidersHorizontal },
          { id: 'risk', label: `Risk Ranking (${summary.atRiskCount} at risk)`, icon: ShieldAlert },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition ${
                active
                  ? 'bg-gradient-to-r from-emerald-500/15 to-cyan-500/15 text-[#182B49] border-emerald-400/70 dark:from-emerald-500/20 dark:to-cyan-500/20 dark:text-white dark:border-emerald-400/50 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800 dark:hover:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-emerald-600 dark:text-emerald-400' : ''}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'courses' ? (
        <CourseEntryList
          analyzedCourses={analyzedCourses}
          scale={scale}
          curriculumSemesters={curriculumData.semesters}
          onUpdateCourse={handleUpdateCourse}
          onRemoveCourse={handleRemoveCourse}
          onAddCourse={handleAddCourse}
          onLoadSemester={handleLoadSemester}
          onApplySplitAll={handleApplySplitAll}
          onClearAllCa={handleClearAllCa}
        />
      ) : (
        <RiskRankingTab riskRanked={riskRanked} scale={scale} />
      )}
    </div>
  );
}