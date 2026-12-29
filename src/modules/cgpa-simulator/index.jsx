import { useState, useMemo, useEffect, useRef } from 'react';
import {
  Calculator,
  Target,
  GitBranch,
  AlertTriangle,
  RotateCcw,
  GraduationCap,
  FlaskConical,
  Sparkles,
  Download,
  Upload,
  Camera,
  Check,
  X,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import curriculumData from '../../data/curriculum.json';
import {
  STORAGE_KEYS,
  DEMO_PROFILES,
  readStorage,
  writeStorage,
  sanitizeImportedData,
  analyzeAcademicState,
} from './utils';
import KpiHeader from './components/KpiHeader';
import GpaTrendChart from './components/GpaTrendChart';
import CalculatorTab from './components/CalculatorTab';
import TargetTab from './components/TargetTab';
import PrerequisiteTab from './components/PrerequisiteTab';
import SnapshotModal from './components/SnapshotModal';

function loadInitialSavedState() {
  const grades = readStorage(STORAGE_KEYS.grades, {});
  const customCourses = readStorage(STORAGE_KEYS.customCourses, []);
  const meta = readStorage(STORAGE_KEYS.meta, {});
  return {
    grades: grades && typeof grades === 'object' ? grades : {},
    customCourses: Array.isArray(customCourses) ? customCourses : [],
    retakes: meta?.retakes && typeof meta.retakes === 'object' ? meta.retakes : {},
    unitOverrides:
      meta?.unitOverrides && typeof meta.unitOverrides === 'object' ? meta.unitOverrides : {},
    entryMode: meta?.entryMode === 'de' ? 'de' : 'utme',
    retakePolicy: meta?.retakePolicy === 'replace' ? 'replace' : 'keep',
  };
}

function cloneState(s) {
  return {
    grades: { ...s.grades },
    retakes: { ...s.retakes },
    unitOverrides: { ...s.unitOverrides },
    customCourses: s.customCourses.map((c) => ({ ...c })),
    entryMode: s.entryMode,
    retakePolicy: s.retakePolicy,
  };
}

export default function CgpaSimulator() {
  const [activeTab, setActiveTab] = useState('calculator');
  const [selectedSemesterId, setSelectedSemesterId] = useState(curriculumData.semesters[0].id);
  const [riskFilter, setRiskFilter] = useState('all');

  // Real persisted user data
  const [savedState, setSavedState] = useState(loadInitialSavedState);

  // Isolated Demo Mode state (never touches savedState)
  const [demoProfileId, setDemoProfileId] = useState(null);
  const [demoState, setDemoState] = useState(null);

  // Compare Changes draft overlay state
  const [sandboxState, setSandboxState] = useState(null);

  // UI controls
  const [showDemoMenu, setShowDemoMenu] = useState(false);
  const [snapshotOpen, setSnapshotOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const fileInputRef = useRef(null);
  const demoMenuRef = useRef(null);

  const isDemo = Boolean(demoProfileId && demoState);
  const isSandbox = Boolean(sandboxState);
  const activeDemo = DEMO_PROFILES.find((d) => d.id === demoProfileId) || null;

  const baseState = isDemo ? demoState : savedState;
  const activeState = isSandbox ? sandboxState : baseState;
  const canCompare = Object.keys(baseState.grades).length > 0 || isSandbox;

  // Persist real user data only
  useEffect(() => {
    writeStorage(STORAGE_KEYS.grades, savedState.grades);
    writeStorage(STORAGE_KEYS.customCourses, savedState.customCourses);
    writeStorage(STORAGE_KEYS.meta, {
      retakes: savedState.retakes,
      unitOverrides: savedState.unitOverrides,
      entryMode: savedState.entryMode,
      retakePolicy: savedState.retakePolicy,
    });
  }, [savedState]);

  // Close demo dropdown when clicking outside
  useEffect(() => {
    function handleOutside(e) {
      if (demoMenuRef.current && !demoMenuRef.current.contains(e.target)) {
        setShowDemoMenu(false);
      }
    }
    if (showDemoMenu) {
      document.addEventListener('mousedown', handleOutside);
      return () => document.removeEventListener('mousedown', handleOutside);
    }
  }, [showDemoMenu]);

  function flashToast(message, type = 'success') {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3000);
  }

  const activeAnalysis = useMemo(
    () => analyzeAcademicState({ curriculum: curriculumData, state: activeState }),
    [activeState]
  );

  const baselineAnalysis = useMemo(
    () =>
      isSandbox
        ? analyzeAcademicState({ curriculum: curriculumData, state: baseState })
        : null,
    [isSandbox, baseState]
  );

  const deltaCGPA =
    isSandbox && baselineAnalysis
      ? activeAnalysis.stats.cgpa - baselineAnalysis.stats.cgpa
      : 0;

  const analyzedMap = useMemo(() => {
    const map = {};
    for (const item of activeAnalysis.prerequisiteAnalysis.analyzedCourses) {
      map[item.code] = item;
    }
    return map;
  }, [activeAnalysis.prerequisiteAnalysis.analyzedCourses]);

  // Keep selectedSemesterId valid when switching UTME <-> DE
  const activeSemester =
    activeAnalysis.semestersWithCustom.find((s) => s.id === selectedSemesterId) ||
    activeAnalysis.semestersWithCustom[0];

  function updateActiveState(updater) {
    if (isSandbox) {
      setSandboxState((prev) => updater(prev));
    } else if (isDemo) {
      setDemoState((prev) => updater(prev));
    } else {
      setSavedState((prev) => updater(prev));
    }
  }

  function handleEntryModeChange(mode) {
    updateActiveState((prev) => ({ ...prev, entryMode: mode }));
    if (mode === 'de' && selectedSemesterId.startsWith('100L')) {
      setSelectedSemesterId('200L-1');
    }
  }

  function handleRetakePolicyChange(policy) {
    updateActiveState((prev) => ({ ...prev, retakePolicy: policy }));
  }

  function handleGradeChange(code, value) {
    updateActiveState((prev) => {
      const nextGrades = { ...prev.grades };
      const nextRetakes = { ...prev.retakes };
      if (!value) {
        delete nextGrades[code];
        delete nextRetakes[code];
      } else {
        nextGrades[code] = value;
        if (value !== 'F') delete nextRetakes[code];
      }
      return { ...prev, grades: nextGrades, retakes: nextRetakes };
    });
  }

  function handleRetakeChange(code, value) {
    updateActiveState((prev) => {
      const nextRetakes = { ...prev.retakes };
      if (!value) delete nextRetakes[code];
      else nextRetakes[code] = value;
      return { ...prev, retakes: nextRetakes };
    });
  }

  function handleQuickFillSemester(grade) {
    const sem = activeSemester;
    updateActiveState((prev) => {
      const nextGrades = { ...prev.grades };
      const nextRetakes = { ...prev.retakes };
      for (const c of sem.courses) {
        if (!grade) {
          delete nextGrades[c.code];
          delete nextRetakes[c.code];
        } else {
          nextGrades[c.code] = grade;
          if (grade !== 'F') delete nextRetakes[c.code];
        }
      }
      return { ...prev, grades: nextGrades, retakes: nextRetakes };
    });
  }

  function handleUnitChange(code, rawValue, baseUnits) {
    const n = parseInt(rawValue, 10);
    if (Number.isNaN(n) || n < 1 || n > 12) return;
    updateActiveState((prev) => {
      const nextOverrides = { ...prev.unitOverrides };
      if (n === baseUnits) delete nextOverrides[code];
      else nextOverrides[code] = n;
      return { ...prev, unitOverrides: nextOverrides };
    });
  }

  function handleAddCustomCourse({ code, title, units, semesterId }) {
    const cleanCode = code.trim().toUpperCase();
    const cleanTitle = title.trim();
    const parsedUnits = parseInt(units, 10);
    if (!cleanCode || !cleanTitle) return 'Enter both a course code and title.';
    if (Number.isNaN(parsedUnits) || parsedUnits < 1 || parsedUnits > 12) {
      return 'Credit units must be between 1 and 12.';
    }
    if (activeAnalysis.allCourses.some((c) => c.code === cleanCode)) {
      return `${cleanCode} already exists in this curriculum.`;
    }
    updateActiveState((prev) => ({
      ...prev,
      customCourses: [
        ...prev.customCourses,
        {
          code: cleanCode,
          title: cleanTitle,
          units: parsedUnits,
          prerequisites: [],
          semesterId,
          isCustom: true,
        },
      ],
    }));
    flashToast(`Added ${cleanCode}`);
    return '';
  }

  function handleRemoveCustomCourse(code) {
    updateActiveState((prev) => {
      const nextGrades = { ...prev.grades };
      const nextRetakes = { ...prev.retakes };
      const nextOverrides = { ...prev.unitOverrides };
      delete nextGrades[code];
      delete nextRetakes[code];
      delete nextOverrides[code];
      return {
        ...prev,
        grades: nextGrades,
        retakes: nextRetakes,
        unitOverrides: nextOverrides,
        customCourses: prev.customCourses.filter((c) => c.code !== code),
      };
    });
  }

  function handleToggleSandbox() {
    if (isSandbox) {
      setSandboxState(null);
      flashToast('Comparison discarded', 'info');
    } else {
      setSandboxState(cloneState(baseState));
    }
  }

  function handleApplySandbox() {
    if (!sandboxState) return;
    if (isDemo) {
      setDemoState(cloneState(sandboxState));
    } else {
      setSavedState(cloneState(sandboxState));
    }
    setSandboxState(null);
    flashToast('Changes applied');
  }

  function handleLoadDemo(profile) {
    setSandboxState(null);
    setDemoProfileId(profile.id);
    setDemoState(cloneState(profile));
    setSelectedSemesterId(profile.focusSemester);
    setShowDemoMenu(false);
    flashToast(`Loaded demo: ${profile.label}`, 'info');
  }

  function handleExitDemo() {
    setSandboxState(null);
    setDemoProfileId(null);
    setDemoState(null);
    setSelectedSemesterId(savedState.entryMode === 'de' ? '200L-1' : '100L-1');
    flashToast('Restored your saved data');
  }

  function handleResetAll() {
    if (isSandbox) {
      setSandboxState({
        grades: {},
        retakes: {},
        unitOverrides: {},
        customCourses: [],
        entryMode: activeState.entryMode,
        retakePolicy: activeState.retakePolicy,
      });
      flashToast('Draft grades cleared', 'info');
      return;
    }
    if (isDemo) {
      setDemoState((prev) => ({
        grades: {},
        retakes: {},
        unitOverrides: {},
        customCourses: [],
        entryMode: prev.entryMode,
        retakePolicy: prev.retakePolicy,
      }));
      flashToast('Demo grades cleared', 'info');
      return;
    }
    setSavedState((prev) => ({
      grades: {},
      retakes: {},
      unitOverrides: {},
      customCourses: [],
      entryMode: prev.entryMode,
      retakePolicy: prev.retakePolicy,
    }));
    flashToast('All grades cleared', 'info');
  }

  function handleExportJSON() {
    const payload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      ...activeState,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `compeng-cgpa-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flashToast('Backup JSON downloaded');
  }

  function handleImportFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const sanitized = sanitizeImportedData(parsed);
        setSandboxState(null);
        setDemoProfileId(null);
        setDemoState(null);
        setSavedState(sanitized);
        if (sanitized.entryMode === 'de' && selectedSemesterId.startsWith('100L')) {
          setSelectedSemesterId('200L-1');
        }
        flashToast('Backup imported successfully');
      } catch (err) {
        flashToast(err?.message || 'Could not read backup file.', 'error');
      }
    };
    reader.readAsText(file);
  }

  function handleJumpToSemester(semesterId) {
    setSelectedSemesterId(semesterId);
    setActiveTab('calculator');
  }

  const { stats, standing, firstClassMeter, prerequisiteAnalysis } = activeAnalysis;

  return (
    <div className="space-y-5">
      {/* Header & Action Toolbar */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 dark:text-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-500/30 px-2.5 py-1 rounded-full mb-2">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>5.0 Scale · {curriculumData.department}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#182B49] dark:text-white tracking-tight">
              Smart CGPA & Prerequisite Analyzer
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
              One-tap grading, true carryover math, trend charts, First-Class cushion tracking, and interactive dependency flows.
            </p>
          </div>

          {/* Primary Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Demo Profile Dropdown */}
            <div className="relative" ref={demoMenuRef}>
              <button
                type="button"
                onClick={() => setShowDemoMenu((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border bg-white text-amber-800 border-amber-200 hover:bg-amber-50 dark:bg-slate-900 dark:text-amber-300 dark:border-amber-500/35 dark:hover:bg-amber-500/15 transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Demo Profiles</span>
              </button>
              {showDemoMenu && (
                <div className="absolute right-0 mt-2 w-72 z-30 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl p-2 space-y-1">
                  {DEMO_PROFILES.map((profile) => (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => handleLoadDemo(profile)}
                      className={`w-full text-left p-2.5 rounded-xl transition ${
                        demoProfileId === profile.id
                          ? 'bg-amber-50 border border-amber-200 dark:bg-amber-500/15 dark:border-amber-500/35'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="text-xs font-bold text-[#182B49] dark:text-white">
                        {profile.label}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        {profile.description}
                      </div>
                    </button>
                  ))}
                  {isDemo && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowDemoMenu(false);
                        handleExitDemo();
                      }}
                      className="w-full text-center py-2 mt-1 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 border-t border-slate-100 dark:border-slate-800"
                    >
                      Exit Demo & Restore My Data
                    </button>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSnapshotOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border bg-gradient-to-r from-cyan-500 to-indigo-600 text-white border-cyan-500/50 hover:brightness-105 shadow-sm transition active:scale-95"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Snapshot</span>
            </button>

            <button
              type="button"
              onClick={handleExportJSON}
              title="Download JSON backup"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-medium border bg-white text-slate-700 border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-800 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Backup</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Restore JSON backup"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-medium border bg-white text-slate-700 border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-800 transition"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Restore</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="hidden"
            />

            <button
              type="button"
              onClick={handleResetAll}
              title="Reset grades"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-medium border bg-white text-slate-600 border-slate-200 hover:text-red-600 hover:border-red-300 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-700 dark:hover:text-red-400 dark:hover:border-red-500/40 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>

        {/* Mode Switches Row (UTME/DE + Retake Policy) */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs shadow-2xs">
            <span className="px-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Entry
            </span>
            {[
              { id: 'utme', label: '100L (UTME)' },
              { id: 'de', label: '200L (DE)' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleEntryModeChange(opt.id)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                  activeState.entryMode === opt.id
                    ? 'bg-cyan-50 text-cyan-800 border border-cyan-200 dark:bg-cyan-500/20 dark:text-cyan-300 dark:border-cyan-500/35'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 border border-transparent'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs shadow-2xs">
            <span className="px-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Retakes
            </span>
            {[
              { id: 'keep', label: 'Keep F (Standard)' },
              { id: 'replace', label: 'Replace F' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleRetakePolicyChange(opt.id)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                  activeState.retakePolicy === opt.id
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/35'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 border border-transparent'
                }`}
              >
                {opt.label}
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
      {isDemo && activeDemo && (
        <div className="rounded-2xl bg-amber-50 border border-amber-300/90 dark:bg-amber-500/12 dark:border-amber-500/35 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              <strong>Demo Active: {activeDemo.label}</strong> — Your real saved grades are safely untouched in the background.
            </span>
          </div>
          <button
            type="button"
            onClick={handleExitDemo}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-200/80 hover:bg-amber-300/80 text-amber-950 dark:bg-amber-500/25 dark:hover:bg-amber-500/35 dark:text-amber-100 transition shrink-0"
          >
            Exit Demo
          </button>
        </div>
      )}

      {/* Compare Changes Sticky Delta Bar */}
      {isSandbox && baselineAnalysis && (
        <div className="sticky top-[4.5rem] z-10 rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-600 text-white p-3.5 shadow-lg shadow-indigo-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap text-xs sm:text-sm">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <FlaskConical className="w-4 h-4" />
              {isDemo ? 'Comparing Against Demo Profile' : 'Comparing Against Saved Grades'}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono font-bold px-2.5 py-1 rounded-full bg-white/15 border border-white/25 tabular-nums">
              <span>{baselineAnalysis.stats.cgpa.toFixed(2)}</span>
              <span>→</span>
              <span>{stats.cgpa.toFixed(2)}</span>
              <span
                className={`inline-flex items-center gap-0.5 ml-1 px-1.5 py-0.5 rounded-md text-[11px] ${
                  deltaCGPA > 0.0001
                    ? 'bg-emerald-400 text-slate-950'
                    : deltaCGPA < -0.0001
                    ? 'bg-rose-400 text-slate-950'
                    : 'bg-white/20 text-white'
                }`}
              >
                {deltaCGPA > 0.0001 ? (
                  <ArrowUpRight className="w-3 h-3" />
                ) : deltaCGPA < -0.0001 ? (
                  <ArrowDownRight className="w-3 h-3" />
                ) : null}
                {deltaCGPA >= 0 ? `+${deltaCGPA.toFixed(2)}` : deltaCGPA.toFixed(2)}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleApplySandbox}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-white text-indigo-700 hover:bg-slate-100 transition"
            >
              <Check className="w-3.5 h-3.5" />
              Apply Changes
            </button>
            <button
              type="button"
              onClick={handleToggleSandbox}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/15 hover:bg-white/25 border border-white/25 transition"
            >
              <X className="w-3.5 h-3.5" />
              Discard
            </button>
          </div>
        </div>
      )}

      {/* Top KPI Cards + Radial CGPA Gauge */}
      <KpiHeader
        stats={stats}
        standing={standing}
        firstClassMeter={firstClassMeter}
        entryMode={activeState.entryMode}
        retakePolicy={activeState.retakePolicy}
        blockedCount={prerequisiteAnalysis.blockedCount}
      />

      {/* Active Carryover Alert */}
      {prerequisiteAnalysis.blockedCount > 0 && (
        <div className="rounded-2xl bg-red-50 border border-red-200 dark:bg-red-500/10 dark:border-red-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-bold text-red-800 dark:text-red-300">
                Action Required: {prerequisiteAnalysis.failedCount} failed course(s) blocking{' '}
                {prerequisiteAnalysis.blockedCount} downstream course(s)
              </p>
              <p className="text-red-700/85 dark:text-red-200/80 text-xs mt-0.5">
                Log a passing retake on the failed row to clear the chain, or inspect affected courses in the flow map.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveTab('prerequisites');
              setRiskFilter('blocked');
            }}
            className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-red-100 hover:bg-red-200 text-red-800 border border-red-300 dark:bg-red-500/20 dark:hover:bg-red-500/30 dark:text-red-200 dark:border-red-500/30 transition shrink-0"
          >
            Inspect Blocked
          </button>
        </div>
      )}

      {/* Semester GPA Trend Chart */}
      <GpaTrendChart
        trendSeries={stats.trendSeries}
        selectedSemesterId={activeSemester.id}
        onSelectSemester={handleJumpToSemester}
      />

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'calculator', label: 'CGPA Calculator', icon: Calculator },
          { id: 'target', label: 'Target Standing Simulator', icon: Target },
          { id: 'prerequisites', label: 'Prerequisite Flow Map', icon: GitBranch },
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

      {/* Active Tab Workspace */}
      {activeTab === 'calculator' && (
        <CalculatorTab
          semestersWithCustom={activeAnalysis.semestersWithCustom}
          activeSemester={activeSemester}
          selectedSemesterId={activeSemester.id}
          onSelectSemester={setSelectedSemesterId}
          grades={activeState.grades}
          retakes={activeState.retakes}
          stats={stats}
          analyzedMap={analyzedMap}
          retakePolicy={activeState.retakePolicy}
          isComparing={isSandbox}
          canCompare={canCompare}
          onToggleCompare={handleToggleSandbox}
          onGradeChange={handleGradeChange}
          onRetakeChange={handleRetakeChange}
          onQuickFillSemester={handleQuickFillSemester}
          onUnitChange={handleUnitChange}
          onAddCustomCourse={handleAddCustomCourse}
          onRemoveCustomCourse={handleRemoveCustomCourse}
        />
      )}

      {activeTab === 'target' && (
        <TargetTab stats={stats} retakePolicy={activeState.retakePolicy} />
      )}

      {activeTab === 'prerequisites' && (
        <PrerequisiteTab
          prerequisiteAnalysis={prerequisiteAnalysis}
          riskFilter={riskFilter}
          onRiskFilterChange={setRiskFilter}
          onJumpToSemester={handleJumpToSemester}
        />
      )}

      {/* Screenshot-Ready Snapshot Modal */}
      <SnapshotModal
        open={snapshotOpen}
        onClose={() => setSnapshotOpen(false)}
        stats={stats}
        standing={standing}
        firstClassMeter={firstClassMeter}
        entryMode={activeState.entryMode}
        isDemo={isDemo}
        demoLabel={activeDemo?.label}
      />
    </div>
  );
}