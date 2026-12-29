export const GRADE_POINTS = {
  A: 5,
  B: 4,
  C: 3,
  D: 2,
  E: 1,
  F: 0,
};

export const GRADE_KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];

export const GRADE_PILL_STYLES = {
  A: {
    active:
      'bg-gradient-to-br from-emerald-500 to-teal-500 text-white border-emerald-500 shadow-sm shadow-emerald-500/30 dark:from-emerald-400 dark:to-teal-500 dark:text-slate-950 dark:border-emerald-400',
    idle:
      'bg-white text-slate-600 border-slate-200 hover:border-emerald-400 hover:text-emerald-700 hover:bg-emerald-50 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-700 dark:hover:border-emerald-500/60 dark:hover:text-emerald-300 dark:hover:bg-emerald-500/10',
  },
  B: {
    active:
      'bg-gradient-to-br from-sky-500 to-cyan-500 text-white border-sky-500 shadow-sm shadow-sky-500/30 dark:from-sky-400 dark:to-cyan-400 dark:text-slate-950 dark:border-sky-400',
    idle:
      'bg-white text-slate-600 border-slate-200 hover:border-sky-400 hover:text-sky-700 hover:bg-sky-50 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-700 dark:hover:border-sky-500/60 dark:hover:text-sky-300 dark:hover:bg-sky-500/10',
  },
  C: {
    active:
      'bg-gradient-to-br from-amber-400 to-yellow-500 text-slate-950 border-amber-400 shadow-sm shadow-amber-500/30 dark:from-amber-300 dark:to-amber-500 dark:text-slate-950',
    idle:
      'bg-white text-slate-600 border-slate-200 hover:border-amber-400 hover:text-amber-800 hover:bg-amber-50 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-700 dark:hover:border-amber-500/60 dark:hover:text-amber-300 dark:hover:bg-amber-500/10',
  },
  D: {
    active:
      'bg-gradient-to-br from-orange-500 to-amber-600 text-white border-orange-500 shadow-sm shadow-orange-500/30 dark:from-orange-400 dark:to-orange-500 dark:text-slate-950',
    idle:
      'bg-white text-slate-600 border-slate-200 hover:border-orange-400 hover:text-orange-700 hover:bg-orange-50 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-700 dark:hover:border-orange-500/60 dark:hover:text-orange-300 dark:hover:bg-orange-500/10',
  },
  E: {
    active:
      'bg-gradient-to-br from-rose-400 to-orange-500 text-white border-rose-400 shadow-sm shadow-rose-500/30 dark:from-rose-400 dark:to-orange-400 dark:text-slate-950',
    idle:
      'bg-white text-slate-600 border-slate-200 hover:border-rose-400 hover:text-rose-700 hover:bg-rose-50 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-700 dark:hover:border-rose-500/60 dark:hover:text-rose-300 dark:hover:bg-rose-500/10',
  },
  F: {
    active:
      'bg-gradient-to-br from-red-600 to-rose-600 text-white border-red-600 shadow-sm shadow-red-500/30 dark:from-red-500 dark:to-rose-600 dark:text-white dark:border-red-500',
    idle:
      'bg-white text-slate-600 border-slate-200 hover:border-red-400 hover:text-red-700 hover:bg-red-50 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-700 dark:hover:border-red-500/60 dark:hover:text-red-300 dark:hover:bg-red-500/10',
  },
};

export const STORAGE_KEYS = {
  grades: 'compeng_cgpa_grades_v1',
  customCourses: 'compeng_cgpa_custom_v1',
  meta: 'compeng_cgpa_meta_v2',
};

export const DEMO_PROFILES = [
  {
    id: 'star-100l',
    label: '100L Star Track',
    description: 'Strong freshman launch at 4.86 CGPA with First-Class cushion.',
    entryMode: 'utme',
    retakePolicy: 'keep',
    focusSemester: '100L-2',
    grades: {
      'MTH 101': 'A',
      'PHY 101': 'A',
      'PHY 107': 'A',
      'CHM 101': 'B',
      'COS 101': 'A',
      'GST 111': 'A',
      'GET 101': 'A',
      'MEE 101': 'A',
      'MTH 102': 'A',
      'PHY 102': 'A',
      'PHY 108': 'A',
      'COS 102': 'A',
      'STA 111': 'A',
      'GST 112': 'A',
      'GET 102': 'A',
      'MEE 102': 'B',
    },
    retakes: {},
    unitOverrides: {},
    customCourses: [],
  },
  {
    id: 'push-first-class',
    label: '2:1 → First-Class Push',
    description: 'Strong 300L rebound closing in on 4.50 with units left to cross.',
    entryMode: 'utme',
    retakePolicy: 'keep',
    focusSemester: '300L-1',
    grades: {
      'MTH 101': 'B',
      'PHY 101': 'B',
      'PHY 107': 'A',
      'CHM 101': 'C',
      'COS 101': 'A',
      'GST 111': 'A',
      'GET 101': 'A',
      'MEE 101': 'B',
      'MTH 102': 'B',
      'PHY 102': 'B',
      'PHY 108': 'A',
      'COS 102': 'A',
      'STA 111': 'B',
      'GST 112': 'A',
      'GET 102': 'A',
      'MEE 102': 'B',
      'MTH 201': 'B',
      'EEE 201': 'C',
      'EEE 203': 'B',
      'CPE 201': 'A',
      'CPE 203': 'A',
      'GET 201': 'B',
      'ENT 211': 'A',
      'MEE 203': 'B',
      'MTH 202': 'A',
      'EEE 202': 'B',
      'EEE 204': 'A',
      'CPE 202': 'A',
      'CPE 204': 'A',
      'GET 204': 'A',
      'STA 201': 'B',
      'GST 212': 'A',
      'CPE 301': 'A',
      'CPE 303': 'A',
      'CPE 305': 'A',
      'CPE 307': 'A',
      'CPE 309': 'A',
      'EEE 301': 'B',
      'GET 301': 'A',
    },
    retakes: {},
    unitOverrides: {},
    customCourses: [],
  },
  {
    id: 'carryover-ripple',
    label: 'Carryover Ripple Demo',
    description: 'One cleared retake (MTH 101) + one active blocker (EEE 201).',
    entryMode: 'utme',
    retakePolicy: 'keep',
    focusSemester: '200L-1',
    grades: {
      'MTH 101': 'F',
      'PHY 101': 'B',
      'PHY 107': 'A',
      'CHM 101': 'C',
      'COS 101': 'A',
      'GST 111': 'B',
      'GET 101': 'A',
      'MEE 101': 'B',
      'MTH 102': 'B',
      'PHY 102': 'C',
      'PHY 108': 'B',
      'COS 102': 'A',
      'STA 111': 'B',
      'GST 112': 'A',
      'GET 102': 'B',
      'MEE 102': 'B',
      'MTH 201': 'B',
      'EEE 201': 'F',
      'EEE 203': 'B',
      'CPE 201': 'A',
      'CPE 203': 'A',
      'GET 201': 'B',
      'ENT 211': 'A',
      'MEE 203': 'B',
    },
    retakes: {
      'MTH 101': 'B',
    },
    unitOverrides: {},
    customCourses: [],
  },
];

export function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing restrictions
  }
}

export function isValidGrade(val) {
  return typeof val === 'string' && Object.prototype.hasOwnProperty.call(GRADE_POINTS, val);
}

export function sanitizeImportedData(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Backup file must contain a JSON object.');
  }

  const grades = {};
  if (parsed.grades && typeof parsed.grades === 'object' && !Array.isArray(parsed.grades)) {
    for (const [code, grade] of Object.entries(parsed.grades)) {
      if (typeof code === 'string' && isValidGrade(grade)) {
        grades[code.trim().toUpperCase()] = grade;
      }
    }
  }

  const retakes = {};
  if (parsed.retakes && typeof parsed.retakes === 'object' && !Array.isArray(parsed.retakes)) {
    for (const [code, grade] of Object.entries(parsed.retakes)) {
      if (typeof code === 'string' && isValidGrade(grade)) {
        retakes[code.trim().toUpperCase()] = grade;
      }
    }
  }

  const unitOverrides = {};
  if (
    parsed.unitOverrides &&
    typeof parsed.unitOverrides === 'object' &&
    !Array.isArray(parsed.unitOverrides)
  ) {
    for (const [code, unit] of Object.entries(parsed.unitOverrides)) {
      const n = parseInt(unit, 10);
      if (typeof code === 'string' && !Number.isNaN(n) && n >= 1 && n <= 12) {
        unitOverrides[code.trim().toUpperCase()] = n;
      }
    }
  }

  const customCourses = [];
  if (Array.isArray(parsed.customCourses)) {
    for (const item of parsed.customCourses) {
      if (!item || typeof item !== 'object') continue;
      const code = typeof item.code === 'string' ? item.code.trim().toUpperCase() : '';
      const title = typeof item.title === 'string' ? item.title.trim() : '';
      const units = parseInt(item.units, 10);
      const semesterId = typeof item.semesterId === 'string' ? item.semesterId : '';
      if (code && title && semesterId && !Number.isNaN(units) && units >= 1 && units <= 12) {
        customCourses.push({
          code,
          title,
          units,
          prerequisites: [],
          semesterId,
          isCustom: true,
        });
      }
    }
  }

  return {
    grades,
    retakes,
    unitOverrides,
    customCourses,
    entryMode: parsed.entryMode === 'de' ? 'de' : 'utme',
    retakePolicy: parsed.retakePolicy === 'replace' ? 'replace' : 'keep',
  };
}

export function getStanding(cgpa, attemptedUnits) {
  if (attemptedUnits === 0) {
    return {
      label: 'Awaiting Grades',
      shortLabel: 'No Data',
      color: 'text-slate-600 dark:text-slate-400',
      bg: 'bg-slate-100 border-slate-200 dark:bg-slate-800 dark:border-slate-700',
      strokeFrom: '#94a3b8',
      strokeTo: '#64748b',
      topBar: 'from-slate-400 to-slate-500',
    };
  }
  if (cgpa >= 4.5) {
    return {
      label: 'First Class',
      shortLabel: '1st Class',
      color: 'text-emerald-700 dark:text-emerald-300',
      bg: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-500/15 dark:border-emerald-500/35',
      strokeFrom: '#10b981',
      strokeTo: '#06b6d4',
      topBar: 'from-emerald-500 via-teal-400 to-cyan-500',
    };
  }
  if (cgpa >= 3.5) {
    return {
      label: 'Second Class Upper (2:1)',
      shortLabel: '2:1 Upper',
      color: 'text-sky-700 dark:text-sky-300',
      bg: 'bg-sky-50 border-sky-200 dark:bg-sky-500/15 dark:border-sky-500/35',
      strokeFrom: '#0ea5e9',
      strokeTo: '#6366f1',
      topBar: 'from-sky-500 via-cyan-400 to-indigo-500',
    };
  }
  if (cgpa >= 2.4) {
    return {
      label: 'Second Class Lower (2:2)',
      shortLabel: '2:2 Lower',
      color: 'text-amber-800 dark:text-amber-300',
      bg: 'bg-amber-50 border-amber-200 dark:bg-amber-500/15 dark:border-amber-500/35',
      strokeFrom: '#f59e0b',
      strokeTo: '#f97316',
      topBar: 'from-amber-400 via-orange-400 to-amber-500',
    };
  }
  if (cgpa >= 1.5) {
    return {
      label: 'Third Class',
      shortLabel: '3rd Class',
      color: 'text-orange-800 dark:text-orange-300',
      bg: 'bg-orange-50 border-orange-200 dark:bg-orange-500/15 dark:border-orange-500/35',
      strokeFrom: '#f97316',
      strokeTo: '#f43f5e',
      topBar: 'from-orange-500 to-rose-500',
    };
  }
  if (cgpa >= 1.0) {
    return {
      label: 'Pass',
      shortLabel: 'Pass',
      color: 'text-rose-700 dark:text-rose-300',
      bg: 'bg-rose-50 border-rose-200 dark:bg-rose-500/15 dark:border-rose-500/35',
      strokeFrom: '#f43f5e',
      strokeTo: '#ec4899',
      topBar: 'from-rose-500 to-pink-500',
    };
  }
  return {
    label: 'Academic Probation',
    shortLabel: 'Probation',
    color: 'text-red-700 dark:text-red-300',
    bg: 'bg-red-50 border-red-200 dark:bg-red-500/20 dark:border-red-500/40',
    strokeFrom: '#ef4444',
    strokeTo: '#b91c1c',
    topBar: 'from-red-600 to-rose-500',
  };
}

export function getDownstreamCourses(courseCode, dependentsMap) {
  const visited = new Set();
  const stack = [...(dependentsMap[courseCode] || [])];
  while (stack.length > 0) {
    const current = stack.pop();
    if (!visited.has(current)) {
      visited.add(current);
      const next = dependentsMap[current] || [];
      for (const item of next) {
        if (!visited.has(item)) stack.push(item);
      }
    }
  }
  return Array.from(visited);
}

export function getRiskTier(downstreamCount) {
  if (downstreamCount >= 4) {
    return {
      key: 'critical',
      label: 'Critical',
      badge:
        'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/35',
      border: 'border-red-200/90 dark:border-red-500/30',
    };
  }
  if (downstreamCount >= 2) {
    return {
      key: 'high',
      label: 'High',
      badge:
        'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/35',
      border: 'border-amber-200/90 dark:border-amber-500/25',
    };
  }
  if (downstreamCount === 1) {
    return {
      key: 'moderate',
      label: 'Moderate',
      badge:
        'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/35',
      border: 'border-slate-200 dark:border-slate-800',
    };
  }
  return {
    key: 'low',
    label: 'Terminal',
    badge:
      'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
    border: 'border-slate-200 dark:border-slate-800',
  };
}

export function computeGradeMix(requiredQP, remainingUnits) {
  const tiers = [
    { high: 'A', highPt: 5, low: 'B', lowPt: 4 },
    { high: 'B', highPt: 4, low: 'C', lowPt: 3 },
    { high: 'C', highPt: 3, low: 'D', lowPt: 2 },
    { high: 'D', highPt: 2, low: 'E', lowPt: 1 },
    { high: 'E', highPt: 1, low: 'F', lowPt: 0 },
  ];

  const reqGpa = requiredQP / remainingUnits;
  for (const tier of tiers) {
    if (reqGpa >= tier.lowPt) {
      const highUnits = Math.min(
        remainingUnits,
        Math.max(0, Math.ceil(requiredQP - tier.lowPt * remainingUnits))
      );
      const lowUnits = remainingUnits - highUnits;
      return {
        highLabel: tier.high,
        highUnits,
        lowLabel: tier.low,
        lowUnits,
      };
    }
  }
  return { highLabel: 'E', highUnits: 0, lowLabel: 'F', lowUnits: remainingUnits };
}

export function computeFirstClassMeter(stats, retakePolicy) {
  const { attemptedUnits, totalQualityPoints, remainingUnits, outstandingCarryoverUnits } = stats;
  if (attemptedUnits === 0) {
    return {
      state: 'empty',
      headline: 'Tap grades below',
      subline: 'First Class starts at 4.50',
      pct: 0,
    };
  }

  const cgpa = totalQualityPoints / attemptedUnits;
  if (cgpa >= 4.5) {
    const excessQP = totalQualityPoints - 4.5 * attemptedUnits;
    const absorbB = Math.floor(excessQP / 0.5 + 1e-9);
    const absorbC = Math.floor(excessQP / 1.5 + 1e-9);
    return {
      state: 'cushion',
      excessQP,
      absorbB,
      absorbC,
      headline: `+${excessQP.toFixed(0)} QP cushion`,
      subline:
        absorbC > 0
          ? `Absorbs ${absorbC}u of C (or ${absorbB}u of B)`
          : absorbB > 0
          ? `Absorbs ${absorbB}u of B above 4.50`
          : 'Razor-thin lead above 4.50',
      pct: Math.min(100, Math.max(0, ((cgpa - 4.5) / 0.5) * 100)),
    };
  }

  const deficitQP = 4.5 * attemptedUnits - totalQualityPoints;
  const futureAUnits = Math.ceil(deficitQP / 0.5 - 1e-9);
  const effectiveRemaining = remainingUnits + outstandingCarryoverUnits;
  const finalDenom =
    retakePolicy === 'keep'
      ? attemptedUnits + effectiveRemaining
      : attemptedUnits - outstandingCarryoverUnits + effectiveRemaining;
  const maxCeiling = finalDenom > 0 ? (totalQualityPoints + 5 * effectiveRemaining) / finalDenom : cgpa;
  const flipBtoA = Math.ceil(deficitQP - 1e-9);

  return {
    state: maxCeiling >= 4.5 - 1e-9 ? 'gap' : 'out-of-reach',
    deficitQP,
    futureAUnits,
    flipBtoA,
    maxCeiling,
    headline: `-${deficitQP.toFixed(0)} QP to 4.50`,
    subline:
      maxCeiling >= 4.5 - 1e-9
        ? `Needs ${futureAUnits}u of A to cross 4.50`
        : `Max ceiling: ${maxCeiling.toFixed(2)} (All A's)`,
    pct: Math.min(100, Math.max(0, (cgpa / 4.5) * 100)),
  };
}

export function analyzeAcademicState({ curriculum, state }) {
  const { grades, retakes, unitOverrides, customCourses, entryMode, retakePolicy } = state;

  const baseSemesters =
    entryMode === 'de'
      ? curriculum.semesters.filter((s) => s.level !== '100L')
      : curriculum.semesters;

  const activeSemesterIds = new Set(baseSemesters.map((s) => s.id));
  const waivedPrereqCodes = new Set();

  if (entryMode === 'de') {
    for (const sem of curriculum.semesters) {
      if (sem.level === '100L') {
        for (const c of sem.courses) {
          waivedPrereqCodes.add(c.code);
        }
      }
    }
  }

  const semestersWithCustom = baseSemesters.map((sem) => ({
    ...sem,
    courses: [
      ...sem.courses.map((c) => ({
        ...c,
        baseUnits: c.units,
        units: unitOverrides[c.code] ?? c.units,
        isOverridden: unitOverrides[c.code] !== undefined && unitOverrides[c.code] !== c.units,
      })),
      ...customCourses
        .filter((c) => c.semesterId === sem.id && activeSemesterIds.has(c.semesterId))
        .map((c) => ({
          ...c,
          baseUnits: c.units,
          units: unitOverrides[c.code] ?? c.units,
          isOverridden: unitOverrides[c.code] !== undefined && unitOverrides[c.code] !== c.units,
        })),
    ],
  }));

  const allCourses = semestersWithCustom.flatMap((sem) =>
    sem.courses.map((course) => ({
      ...course,
      semesterId: sem.id,
      semesterLabel: `${sem.level} S${sem.semester}`,
      shortLabel: `${sem.level.replace('L', '')}S${sem.semester}`,
    }))
  );

  let attemptedUnits = 0;
  let totalQualityPoints = 0;
  let totalCurriculumUnits = 0;
  let curriculumGradedUnits = 0;
  let activeFailedCount = 0;
  let clearedRetakeCount = 0;
  let outstandingCarryoverUnits = 0;
  const semesterStats = {};

  for (const sem of semestersWithCustom) {
    let semAttemptedUnits = 0;
    let semQualityPoints = 0;
    let semPlannedUnits = 0;
    let semGradedUnits = 0;
    let semHasClearedRetake = false;

    for (const course of sem.courses) {
      const units = course.units;
      semPlannedUnits += units;
      totalCurriculumUnits += units;

      const grade = grades[course.code];
      const retake = retakes[course.code];

      if (isValidGrade(grade)) {
        curriculumGradedUnits += units;
        semGradedUnits += units;

        if (grade === 'F' && isValidGrade(retake)) {
          if (retakePolicy === 'keep') {
            attemptedUnits += units * 2;
            totalQualityPoints += GRADE_POINTS[retake] * units;
            semAttemptedUnits += units;
            semQualityPoints += 0;
          } else {
            attemptedUnits += units;
            totalQualityPoints += GRADE_POINTS[retake] * units;
            semAttemptedUnits += units;
            semQualityPoints += GRADE_POINTS[retake] * units;
          }

          if (retake === 'F') {
            activeFailedCount += 1;
            outstandingCarryoverUnits += units;
          } else {
            clearedRetakeCount += 1;
            semHasClearedRetake = true;
          }
        } else {
          const pts = GRADE_POINTS[grade] * units;
          attemptedUnits += units;
          totalQualityPoints += pts;
          semAttemptedUnits += units;
          semQualityPoints += pts;

          if (grade === 'F') {
            activeFailedCount += 1;
            outstandingCarryoverUnits += units;
          }
        }
      }
    }

    semesterStats[sem.id] = {
      id: sem.id,
      level: sem.level,
      semester: sem.semester,
      shortLabel: `${sem.level.replace('L', '')}S${sem.semester}`,
      title: sem.title,
      completedUnits: semGradedUnits,
      plannedUnits: semPlannedUnits,
      attemptedUnits: semAttemptedUnits,
      gpa: semAttemptedUnits > 0 ? semQualityPoints / semAttemptedUnits : null,
      hasClearedRetake: semHasClearedRetake,
    };
  }

  const cgpa = attemptedUnits > 0 ? totalQualityPoints / attemptedUnits : 0;
  const remainingUnits = Math.max(0, totalCurriculumUnits - curriculumGradedUnits);
  const effectiveRemainingUnits = remainingUnits + outstandingCarryoverUnits;
  const completionPct =
    totalCurriculumUnits > 0 ? Math.round((curriculumGradedUnits / totalCurriculumUnits) * 100) : 0;

  // Build prerequisite dependency graph
  const courseMap = {};
  const dependentsMap = {};

  for (const c of allCourses) {
    courseMap[c.code] = c;
    if (!dependentsMap[c.code]) dependentsMap[c.code] = [];
  }

  for (const c of allCourses) {
    for (const prereq of c.prerequisites || []) {
      if (waivedPrereqCodes.has(prereq)) continue;
      if (!dependentsMap[prereq]) dependentsMap[prereq] = [];
      dependentsMap[prereq].push(c.code);
    }
  }

  const activeFailedCodes = new Set();
  const clearedRetakeCodes = new Set();
  const passedCodes = new Set();

  for (const c of allCourses) {
    const grade = grades[c.code];
    const retake = retakes[c.code];
    if (!isValidGrade(grade)) continue;

    if (grade === 'F') {
      if (isValidGrade(retake) && retake !== 'F') {
        clearedRetakeCodes.add(c.code);
        passedCodes.add(c.code);
      } else {
        activeFailedCodes.add(c.code);
      }
    } else {
      passedCodes.add(c.code);
    }
  }

  const blockedByMap = {};
  for (const fCode of activeFailedCodes) {
    const chain = getDownstreamCourses(fCode, dependentsMap);
    for (const blockedCode of chain) {
      if (!blockedByMap[blockedCode]) blockedByMap[blockedCode] = [];
      blockedByMap[blockedCode].push(fCode);
    }
  }

  const analyzedCourses = allCourses.map((c) => {
    const effectivePrereqs = (c.prerequisites || []).filter((p) => !waivedPrereqCodes.has(p));
    const waivedPrereqs = (c.prerequisites || []).filter((p) => waivedPrereqCodes.has(p));
    const directDependents = (dependentsMap[c.code] || []).filter((code) => courseMap[code]);
    const downstream = getDownstreamCourses(c.code, dependentsMap).filter((code) => courseMap[code]);
    const downstreamUnits = downstream.reduce(
      (sum, code) => sum + (courseMap[code]?.units || 0),
      0
    );
    const tier = getRiskTier(downstream.length);
    const blockedBy = blockedByMap[c.code] || [];
    const isFailed = activeFailedCodes.has(c.code);
    const isRetakeCleared = clearedRetakeCodes.has(c.code);
    const isPassed = passedCodes.has(c.code);

    let status = 'pending';
    if (isFailed) status = 'failed';
    else if (isRetakeCleared) status = 'cleared';
    else if (isPassed) status = 'passed';
    else if (blockedBy.length > 0) status = 'blocked';

    return {
      ...c,
      effectivePrereqs,
      waivedPrereqs,
      directDependents,
      downstream,
      downstreamUnits,
      tier,
      blockedBy,
      isFailed,
      isRetakeCleared,
      isPassed,
      status,
    };
  });

  analyzedCourses.sort((a, b) => {
    if (a.isFailed !== b.isFailed) return a.isFailed ? -1 : 1;
    if ((a.blockedBy.length > 0) !== (b.blockedBy.length > 0)) {
      return a.blockedBy.length > 0 ? -1 : 1;
    }
    return b.downstream.length - a.downstream.length || b.units - a.units;
  });

  const trendSeries = semestersWithCustom.map((sem) => semesterStats[sem.id]);
  const gradedTrend = trendSeries.filter((s) => s.gpa !== null);
  const peakSemester = gradedTrend.reduce(
    (best, cur) => (!best || cur.gpa > best.gpa ? cur : best),
    null
  );

  const stats = {
    attemptedUnits,
    curriculumGradedUnits,
    totalCurriculumUnits,
    remainingUnits,
    effectiveRemainingUnits,
    outstandingCarryoverUnits,
    totalQualityPoints,
    cgpa,
    completionPct,
    activeFailedCount,
    clearedRetakeCount,
    semesterStats,
    trendSeries,
    peakSemester,
  };

  return {
    semestersWithCustom,
    allCourses,
    stats,
    standing: getStanding(cgpa, attemptedUnits),
    firstClassMeter: computeFirstClassMeter(stats, retakePolicy),
    prerequisiteAnalysis: {
      courseMap,
      analyzedCourses,
      failedCount: activeFailedCodes.size,
      blockedCount: Object.keys(blockedByMap).length,
      criticalCount: analyzedCourses.filter((c) => c.tier.key === 'critical').length,
    },
  };
}