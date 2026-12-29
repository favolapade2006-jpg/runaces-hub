export const STORAGE_KEY = 'compeng_ca_rescue_v1';

export const GRADE_SCALES = {
  standard: {
    id: 'standard',
    label: 'Standard (E = 40)',
    passMin: 40,
    passLabel: 'E',
    grades: [
      { label: 'A', min: 70, pts: 5 },
      { label: 'B', min: 60, pts: 4 },
      { label: 'C', min: 50, pts: 3 },
      { label: 'D', min: 45, pts: 2 },
      { label: 'E', min: 40, pts: 1 },
      { label: 'F', min: 0, pts: 0 },
    ],
  },
  no_e: {
    id: 'no_e',
    label: 'No E (Pass = 45)',
    passMin: 45,
    passLabel: 'D',
    grades: [
      { label: 'A', min: 70, pts: 5 },
      { label: 'B', min: 60, pts: 4 },
      { label: 'C', min: 50, pts: 3 },
      { label: 'D', min: 45, pts: 2 },
      { label: 'F', min: 0, pts: 0 },
    ],
  },
};

export const SPLIT_PRESETS = [
  { id: '30/70', caMax: 30, examMax: 70, label: '30 / 70' },
  { id: '40/60', caMax: 40, examMax: 60, label: '40 / 60' },
];

export const GRADE_PILL_COLOR = {
  A: {
    active:
      'bg-gradient-to-br from-emerald-500 to-teal-500 text-white border-emerald-500 shadow-xs dark:from-emerald-400 dark:to-teal-500 dark:text-slate-950 dark:border-emerald-400',
    idle:
      'bg-white text-slate-600 border-slate-200 hover:border-emerald-400 hover:text-emerald-700 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-700 dark:hover:border-emerald-500/60 dark:hover:text-emerald-300',
  },
  B: {
    active:
      'bg-gradient-to-br from-sky-500 to-cyan-500 text-white border-sky-500 shadow-xs dark:from-sky-400 dark:to-cyan-400 dark:text-slate-950 dark:border-sky-400',
    idle:
      'bg-white text-slate-600 border-slate-200 hover:border-sky-400 hover:text-sky-700 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-700 dark:hover:border-sky-500/60 dark:hover:text-sky-300',
  },
  C: {
    active:
      'bg-gradient-to-br from-amber-400 to-yellow-500 text-slate-950 border-amber-400 shadow-xs dark:from-amber-300 dark:to-amber-500 dark:text-slate-950',
    idle:
      'bg-white text-slate-600 border-slate-200 hover:border-amber-400 hover:text-amber-800 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-700 dark:hover:border-amber-500/60 dark:hover:text-amber-300',
  },
  D: {
    active:
      'bg-gradient-to-br from-orange-500 to-amber-600 text-white border-orange-500 shadow-xs dark:from-orange-400 dark:to-orange-500 dark:text-slate-950',
    idle:
      'bg-white text-slate-600 border-slate-200 hover:border-orange-400 hover:text-orange-700 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-700 dark:hover:border-orange-500/60 dark:hover:text-orange-300',
  },
  E: {
    active:
      'bg-gradient-to-br from-rose-400 to-orange-500 text-white border-rose-400 shadow-xs dark:from-rose-400 dark:to-orange-400 dark:text-slate-950',
    idle:
      'bg-white text-slate-600 border-slate-200 hover:border-rose-400 hover:text-rose-700 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-700 dark:hover:border-rose-500/60 dark:hover:text-rose-300',
  },
};

export const DEMO_COURSES = [
  {
    id: 'demo-eee-201',
    code: 'EEE 201',
    title: 'Electrical Engineering Fundamentals I',
    units: 3,
    caMax: 30,
    caScore: 10,
    targetGrade: 'A',
  },
  {
    id: 'demo-mth-201',
    code: 'MTH 201',
    title: 'Mathematical Methods I',
    units: 3,
    caMax: 30,
    caScore: 15,
    targetGrade: 'A',
  },
  {
    id: 'demo-cpe-201',
    code: 'CPE 201',
    title: 'Digital Logic Design',
    units: 3,
    caMax: 40,
    caScore: 31,
    targetGrade: 'A',
  },
  {
    id: 'demo-cpe-203',
    code: 'CPE 203',
    title: 'Computer Programming II',
    units: 2,
    caMax: 40,
    caScore: 34,
    targetGrade: 'A',
  },
  {
    id: 'demo-mee-203',
    code: 'MEE 203',
    title: 'Engineering Materials',
    units: 2,
    caMax: 40,
    caScore: 9,
    targetGrade: 'A',
  },
  {
    id: 'demo-get-201',
    code: 'GET 201',
    title: 'Applied Electricity',
    units: 2,
    caMax: 30,
    caScore: 26,
    targetGrade: 'B',
  },
  {
    id: 'demo-ent-211',
    code: 'ENT 211',
    title: 'Entrepreneurship & Innovation',
    units: 2,
    caMax: 30,
    caScore: 28,
    targetGrade: 'A',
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
    // Ignore storage quota or private mode issues
  }
}

export function getScale(scaleId) {
  return GRADE_SCALES[scaleId] || GRADE_SCALES.standard;
}

export function getGradeForScore(total, scale) {
  for (const grade of scale.grades) {
    if (total + 1e-9 >= grade.min) return grade;
  }
  return scale.grades[scale.grades.length - 1];
}

export function formatScore(value) {
  if (!Number.isFinite(value)) return '—';
  const clamped = Math.max(0, value);
  return Math.abs(clamped - Math.round(clamped)) < 0.05
    ? String(Math.round(clamped))
    : clamped.toFixed(1);
}

export function buildDownstreamMap(curriculum) {
  const dependents = {};
  const semesters = curriculum?.semesters || [];

  for (const sem of semesters) {
    for (const course of sem.courses || []) {
      const code = course.code.trim().toUpperCase();
      if (!dependents[code]) dependents[code] = [];
      for (const prereq of course.prerequisites || []) {
        const pCode = prereq.trim().toUpperCase();
        if (!dependents[pCode]) dependents[pCode] = [];
        dependents[pCode].push(code);
      }
    }
  }

  const countMap = {};
  for (const code of Object.keys(dependents)) {
    const visited = new Set();
    const stack = [...dependents[code]];
    while (stack.length > 0) {
      const cur = stack.pop();
      if (!visited.has(cur)) {
        visited.add(cur);
        for (const nxt of dependents[cur] || []) {
          if (!visited.has(nxt)) stack.push(nxt);
        }
      }
    }
    countMap[code] = visited.size;
  }

  return countMap;
}

function getStatusStyle(key) {
  switch (key) {
    case 'impossible':
      return {
        label: 'Out of Reach',
        badge:
          'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/20 dark:text-red-300 dark:border-red-500/40',
        bar: 'from-red-600 to-rose-500',
        border: 'border-red-300 dark:border-red-500/45',
      };
    case 'critical':
      return {
        label: 'Critical Clutch',
        badge:
          'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/35',
        bar: 'from-rose-500 to-orange-500',
        border: 'border-rose-200 dark:border-rose-500/35',
      };
    case 'stretch':
      return {
        label: 'Stretch',
        badge:
          'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/35',
        bar: 'from-amber-400 to-orange-500',
        border: 'border-amber-200 dark:border-amber-500/30',
      };
    case 'moderate':
      return {
        label: 'Moderate',
        badge:
          'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/35',
        bar: 'from-sky-500 to-cyan-400',
        border: 'border-slate-200 dark:border-slate-800',
      };
    case 'comfortable':
      return {
        label: 'On Track',
        badge:
          'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/35',
        bar: 'from-emerald-500 to-teal-400',
        border: 'border-slate-200 dark:border-slate-800',
      };
    case 'secured':
      return {
        label: 'Secured',
        badge:
          'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/35',
        bar: 'from-teal-500 to-emerald-400',
        border: 'border-emerald-200/80 dark:border-emerald-500/30',
      };
    default:
      return {
        label: 'Needs CA',
        badge:
          'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
        bar: 'from-slate-300 to-slate-400 dark:from-slate-700 dark:to-slate-600',
        border: 'border-slate-200 dark:border-slate-800',
      };
  }
}

export function analyzeCourse(course, scale, downstreamMap, simExamPct) {
  const caMax = Number(course.caMax) === 40 ? 40 : 30;
  const examMax = 100 - caMax;
  const units = Math.max(1, parseInt(course.units, 10) || 1);
  const passingGrades = scale.grades.filter((g) => g.pts > 0);
  const targetObj =
    passingGrades.find((g) => g.label === course.targetGrade) ||
    (course.targetGrade === 'E'
      ? passingGrades[passingGrades.length - 1]
      : passingGrades[0]);

  const rawCaScore =
    course.caScore === null || course.caScore === undefined
      ? ''
      : String(course.caScore);
  const rawTrimmed = rawCaScore.trim();
  const hasCa =
    rawTrimmed !== '' &&
    rawTrimmed !== '.' &&
    Number.isFinite(Number(rawTrimmed));

  const caScore = hasCa ? Math.min(caMax, Math.max(0, Number(rawTrimmed))) : 0;
  const caPct = hasCa ? (caScore / caMax) * 100 : 0;
  const maxTotal = hasCa ? caScore + examMax : 100;
  const bestPossibleGrade = getGradeForScore(maxTotal, scale);
  const downstreamCount = downstreamMap[course.code.trim().toUpperCase()] || 0;

  if (!hasCa) {
    return {
      ...course,
      units,
      caMax,
      examMax,
      hasCa: false,
      rawCaScore,
      caScore: 0,
      caPct: 0,
      targetObj,
      maxTotal: 100,
      bestPossibleGrade,
      rawNeededTarget: targetObj.min,
      neededForTarget: targetObj.min,
      neededForTargetPct: (targetObj.min / examMax) * 100,
      neededForPass: scale.passMin,
      neededForPassPct: (scale.passMin / examMax) * 100,
      passImpossible: false,
      passDanger: false,
      passSecured: false,
      downstreamCount,
      statusKey: 'pending',
      status: getStatusStyle('pending'),
      matrix: passingGrades.map((g) => ({
        ...g,
        needed: g.min,
        pct: (g.min / examMax) * 100,
        achievable: true,
        secured: false,
      })),
      simExamScore: 0,
      simTotal: 0,
      simGrade: scale.grades[scale.grades.length - 1],
      urgencyScore: -1000,
    };
  }

  const rawNeededTarget = targetObj.min - caScore;
  const neededForTarget = Math.max(0, rawNeededTarget);
  const neededForTargetPct = (rawNeededTarget / examMax) * 100;

  const rawNeededPass = scale.passMin - caScore;
  const neededForPass = Math.max(0, rawNeededPass);
  const neededForPassPct = (rawNeededPass / examMax) * 100;

  const passImpossible = rawNeededPass > examMax + 1e-9;
  const passSecured = rawNeededPass <= 1e-9;
  const passDanger = !passImpossible && !passSecured && neededForPassPct >= 60 - 1e-9;

  let statusKey = 'comfortable';
  if (rawNeededTarget <= 1e-9) statusKey = 'secured';
  else if (rawNeededTarget > examMax + 1e-9) statusKey = 'impossible';
  else if (neededForTargetPct > 85) statusKey = 'critical';
  else if (neededForTargetPct > 70) statusKey = 'stretch';
  else if (neededForTargetPct > 50) statusKey = 'moderate';

  const matrix = passingGrades.map((g) => {
    const raw = g.min - caScore;
    return {
      ...g,
      needed: Math.max(0, raw),
      pct: (raw / examMax) * 100,
      achievable: raw <= examMax + 1e-9,
      secured: raw <= 1e-9,
    };
  });

  const simExamScore = (Math.min(100, Math.max(0, simExamPct)) / 100) * examMax;
  const simTotal = caScore + simExamScore;
  const simGrade = getGradeForScore(simTotal, scale);

  let urgencyScore = -100;
  if (statusKey !== 'secured') {
    urgencyScore =
      (passImpossible ? 1000 : passDanger ? 320 : 0) +
      (statusKey === 'impossible' ? 190 : neededForTargetPct * 1.6) +
      downstreamCount * 14 +
      units * 8;
  }

  return {
    ...course,
    units,
    caMax,
    examMax,
    hasCa: true,
    rawCaScore,
    caScore,
    caPct,
    targetObj,
    maxTotal,
    bestPossibleGrade,
    rawNeededTarget,
    neededForTarget,
    neededForTargetPct,
    neededForPass,
    neededForPassPct,
    passImpossible,
    passDanger,
    passSecured,
    downstreamCount,
    statusKey,
    status: getStatusStyle(statusKey),
    matrix,
    simExamScore,
    simTotal,
    simGrade,
    urgencyScore,
  };
}

export function analyzeAll({ courses, scale, downstreamMap, simExamPct }) {
  const analyzedCourses = courses.map((c) =>
    analyzeCourse(c, scale, downstreamMap, simExamPct)
  );

  const entered = analyzedCourses.filter((c) => c.hasCa);
  const totalUnits = analyzedCourses.reduce((sum, c) => sum + c.units, 0);
  const enteredUnits = entered.reduce((sum, c) => sum + c.units, 0);

  const avgCaPct =
    entered.length > 0
      ? entered.reduce((sum, c) => sum + c.caPct, 0) / entered.length
      : 0;

  const atRiskCount = entered.filter((c) =>
    ['impossible', 'critical', 'stretch'].includes(c.statusKey) || c.passDanger
  ).length;
  const passRiskCount = entered.filter((c) => c.passDanger || c.passImpossible).length;
  const securedCount = entered.filter((c) => c.statusKey === 'secured').length;
  const impossibleCount = entered.filter((c) => c.statusKey === 'impossible').length;

  const targetQP = entered.reduce((sum, c) => {
    const pts =
      c.statusKey === 'impossible' ? c.bestPossibleGrade.pts : c.targetObj.pts;
    return sum + pts * c.units;
  }, 0);
  const targetSgpa = enteredUnits > 0 ? targetQP / enteredUnits : 0;

  const simQP = entered.reduce((sum, c) => sum + c.simGrade.pts * c.units, 0);
  const simSgpa = enteredUnits > 0 ? simQP / enteredUnits : 0;

  const riskRanked = [...analyzedCourses].sort(
    (a, b) => b.urgencyScore - a.urgencyScore || b.units - a.units
  );

  const hardestCourse =
    riskRanked.find((c) => c.hasCa && c.statusKey !== 'secured') || null;

  return {
    analyzedCourses,
    riskRanked,
    summary: {
      totalCourses: analyzedCourses.length,
      enteredCount: entered.length,
      totalUnits,
      enteredUnits,
      avgCaPct,
      atRiskCount,
      passRiskCount,
      securedCount,
      impossibleCount,
      targetSgpa,
      simSgpa,
      hardestCourse,
    },
  };
}

export function buildCopySummary(riskRanked, scale, summary) {
  const lines = [
    `CompEng Hub — CA-to-Exam Rescue Plan (${scale.label})`,
    `Courses Entered: ${summary.enteredCount}/${summary.totalCourses} | Avg CA: ${Math.round(summary.avgCaPct)}% | At-Risk: ${summary.atRiskCount} | Max Target SGPA: ${summary.targetSgpa.toFixed(2)}`,
    '',
  ];

  let idx = 1;
  for (const c of riskRanked) {
    if (!c.hasCa) {
      lines.push(`${idx}. [PENDING] ${c.code} (${c.units}u) — CA not entered yet`);
    } else {
      const targetStr =
        c.statusKey === 'secured'
          ? `${c.targetObj.label} already secured`
          : c.statusKey === 'impossible'
          ? `${c.targetObj.label} out of reach (best possible: ${c.bestPossibleGrade.label}, max ${formatScore(c.maxTotal)})`
          : `Need ${formatScore(c.neededForTarget)}/${c.examMax} (${Math.round(c.neededForTargetPct)}%) for ${c.targetObj.label}`;

      const passStr = c.passSecured
        ? 'Pass secured'
        : c.passImpossible
        ? 'Carryover unavoidable'
        : `Pass (${scale.passLabel}): ${formatScore(c.neededForPass)}/${c.examMax}`;

      const rippleStr =
        c.downstreamCount > 0 ? ` | Unlocks ${c.downstreamCount} course(s)` : '';

      lines.push(
        `${idx}. [${c.status.label.toUpperCase()}] ${c.code} (${c.units}u) — CA ${formatScore(c.caScore)}/${c.caMax} -> ${targetStr} | ${passStr}${rippleStr}`
      );
    }
    idx += 1;
  }

  return lines.join('\n');
}