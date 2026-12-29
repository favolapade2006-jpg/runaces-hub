import { useState, useMemo } from 'react';
import { AlertTriangle, CheckCircle2, Target } from 'lucide-react';
import { computeGradeMix, getStanding } from '../utils';

export default function TargetTab({ stats, retakePolicy }) {
  const [useManualTotals, setUseManualTotals] = useState(false);
  const [manualCGPA, setManualCGPA] = useState('4.20');
  const [manualCompletedUnits, setManualCompletedUnits] = useState('57');
  const [manualRemainingUnits, setManualRemainingUnits] = useState('113');
  const [targetCGPA, setTargetCGPA] = useState('4.50');

  const targetCalc = useMemo(() => {
    const target = Math.min(5, Math.max(0, parseFloat(targetCGPA) || 0));

    if (useManualTotals) {
      const c0 = Math.max(0, parseFloat(manualCompletedUnits) || 0);
      const g0 = Math.min(5, Math.max(0, parseFloat(manualCGPA) || 0));
      const r = Math.max(0, parseFloat(manualRemainingUnits) || 0);
      if (r <= 0) return { status: 'no-remaining', c0, g0, r, target };

      const q0 = c0 * g0;
      const totalDenom = c0 + r;
      const qNeeded = target * totalDenom - q0;
      const requiredGpa = qNeeded / r;
      const maxAchievable = (q0 + 5 * r) / totalDenom;
      const minAchievable = q0 / totalDenom;

      if (requiredGpa > 5 + 1e-9) {
        return { status: 'impossible', c0, g0, r, target, requiredGpa, maxAchievable, minAchievable };
      }
      if (requiredGpa <= 0) {
        return { status: 'secured', c0, g0, r, target, requiredGpa: 0, maxAchievable, minAchievable };
      }
      return {
        status: 'achievable',
        c0,
        g0,
        r,
        target,
        requiredGpa,
        maxAchievable,
        minAchievable,
        mix: computeGradeMix(qNeeded, r),
      };
    }

    const c0 = stats.attemptedUnits;
    const g0 = stats.cgpa;
    const q0 = stats.totalQualityPoints;
    const r = stats.effectiveRemainingUnits;
    if (r <= 0) return { status: 'no-remaining', c0, g0, r, target };

    const totalDenom =
      retakePolicy === 'keep' ? c0 + r : c0 - stats.outstandingCarryoverUnits + r;
    const qNeeded = target * totalDenom - q0;
    const requiredGpa = qNeeded / r;
    const maxAchievable = (q0 + 5 * r) / totalDenom;
    const minAchievable = q0 / totalDenom;

    if (requiredGpa > 5 + 1e-9) {
      return { status: 'impossible', c0, g0, r, target, requiredGpa, maxAchievable, minAchievable };
    }
    if (requiredGpa <= 0) {
      return { status: 'secured', c0, g0, r, target, requiredGpa: 0, maxAchievable, minAchievable };
    }
    return {
      status: 'achievable',
      c0,
      g0,
      r,
      target,
      requiredGpa,
      maxAchievable,
      minAchievable,
      mix: computeGradeMix(qNeeded, r),
    };
  }, [
    useManualTotals,
    manualCGPA,
    manualCompletedUnits,
    manualRemainingUnits,
    targetCGPA,
    stats.attemptedUnits,
    stats.cgpa,
    stats.totalQualityPoints,
    stats.effectiveRemainingUnits,
    stats.outstandingCarryoverUnits,
    retakePolicy,
  ]);

  return (
    <div className="grid lg:grid-cols-12 gap-5">
      {/* Inputs Panel */}
      <div className="lg:col-span-5 rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-5 space-y-5 shadow-sm">
        <div>
          <h2 className="font-bold text-[#182B49] dark:text-white">Standing Inputs</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Pulls directly from your calculator (including active carryovers) or test any quick scenario manually.
          </p>
        </div>

        <div className="flex rounded-xl bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setUseManualTotals(false)}
            className={`flex-1 text-xs font-semibold py-2 rounded-lg transition ${
              !useManualTotals
                ? 'bg-white text-emerald-700 shadow-xs dark:bg-emerald-500/20 dark:text-emerald-300 dark:shadow-none'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            From Calculator
          </button>
          <button
            type="button"
            onClick={() => setUseManualTotals(true)}
            className={`flex-1 text-xs font-semibold py-2 rounded-lg transition ${
              useManualTotals
                ? 'bg-white text-emerald-700 shadow-xs dark:bg-emerald-500/20 dark:text-emerald-300 dark:shadow-none'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Manual Entry
          </button>
        </div>

        {useManualTotals ? (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Current CGPA (0.00 – 5.00)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="5"
                value={manualCGPA}
                onChange={(e) => setManualCGPA(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-cyan-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Attempted Units
                </label>
                <input
                  type="number"
                  min="0"
                  value={manualCompletedUnits}
                  onChange={(e) => setManualCompletedUnits(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Remaining Units
                </label>
                <input
                  type="number"
                  min="1"
                  value={manualRemainingUnits}
                  onChange={(e) => setManualRemainingUnits(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-cyan-500"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-500">Current</div>
                <div className="text-lg font-extrabold text-[#182B49] dark:text-white tabular-nums mt-0.5">
                  {stats.cgpa.toFixed(2)}
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-500">Attempted</div>
                <div className="text-lg font-extrabold text-[#182B49] dark:text-white tabular-nums mt-0.5">
                  {stats.attemptedUnits}u
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-500">Left to Sit</div>
                <div className="text-lg font-extrabold text-[#182B49] dark:text-white tabular-nums mt-0.5">
                  {stats.effectiveRemainingUnits}u
                </div>
              </div>
            </div>
            {stats.outstandingCarryoverUnits > 0 && (
              <p className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-lg px-3 py-1.5">
                Includes {stats.outstandingCarryoverUnits}u of unpassed carryover(s) awaiting retake ({retakePolicy === 'keep' ? 'F kept' : 'F replaced'}).
              </p>
            )}
          </div>
        )}

        <div className="space-y-2.5">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Target Graduation CGPA
          </label>
          <div className="flex flex-wrap gap-2">
            {[
              { label: '2:1 (3.50)', val: '3.50' },
              { label: 'First Class (4.50)', val: '4.50' },
              { label: '4.75', val: '4.75' },
              { label: '5.00', val: '5.00' },
            ].map((preset) => (
              <button
                key={preset.val}
                type="button"
                onClick={() => setTargetCGPA(preset.val)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                  targetCGPA === preset.val
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-500/20 dark:border-emerald-500/40 dark:text-emerald-300'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-400 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <input
            type="number"
            step="0.01"
            min="1"
            max="5"
            value={targetCGPA}
            onChange={(e) => setTargetCGPA(e.target.value)}
            aria-label="Custom target CGPA"
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Results Panel */}
      <div className="lg:col-span-7 relative overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-5 flex flex-col justify-between gap-6 shadow-sm">
        <div
          className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${
            targetCalc.status === 'impossible'
              ? 'from-red-500 to-rose-500'
              : 'from-emerald-500 via-cyan-500 to-violet-500'
          }`}
        />

        {targetCalc.status === 'no-remaining' ? (
          <div className="text-center py-12 text-slate-500 dark:text-slate-400 text-sm">
            Enter remaining credit units greater than 0 to simulate your target standing.
          </div>
        ) : targetCalc.status === 'impossible' ? (
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 dark:text-red-300 dark:bg-red-500/15 dark:border-red-500/35 px-3 py-1 rounded-full">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Target Out of Reach With Remaining Units</span>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-red-600 dark:text-red-400 tabular-nums">
                {targetCalc.requiredGpa.toFixed(2)} GPA Needed
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                Reaching{' '}
                <strong className="text-[#182B49] dark:text-white">
                  {targetCalc.target.toFixed(2)}
                </strong>{' '}
                exceeds the 5.00 maximum over your remaining{' '}
                <strong className="text-[#182B49] dark:text-white">{targetCalc.r} units</strong>.
              </p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Maximum Achievable CGPA (All A&apos;s)
              </div>
              <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
                {targetCalc.maxAchievable.toFixed(2)}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Standing: {getStanding(targetCalc.maxAchievable, 1).label}
              </p>
            </div>
          </div>
        ) : targetCalc.status === 'secured' ? (
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 dark:text-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-500/35 px-3 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Target Mathematically Secured</span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Even with minimal extra points, your CGPA stays at or above{' '}
              <strong className="text-emerald-600 dark:text-emerald-400">
                {targetCalc.minAchievable.toFixed(2)}
              </strong>
              . Keep passing every required course and prerequisite to graduate on time.
            </p>
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Ceiling If You Score All A&apos;s
              </div>
              <div className="text-2xl font-extrabold text-[#182B49] dark:text-white mt-1 tabular-nums">
                {targetCalc.maxAchievable.toFixed(2)}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 dark:text-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-500/35 px-3 py-1 rounded-full">
              <Target className="w-3.5 h-3.5" />
              <span>Target Achievable</span>
            </div>

            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                Required Average GPA Across Next {targetCalc.r} Units
              </div>
              <div className="text-4xl font-extrabold text-[#182B49] dark:text-white mt-1 tabular-nums">
                {targetCalc.requiredGpa.toFixed(2)}
                <span className="text-lg font-medium text-slate-400 dark:text-slate-500">
                  {' '}
                  / 5.00
                </span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 mb-1.5">
                <span>Effort Intensity</span>
                <span className="font-mono font-semibold tabular-nums">
                  {((targetCalc.requiredGpa / 5) * 100).toFixed(0)}%
                </span>
              </div>
              <div className="h-2.5 bg-slate-200 dark:bg-slate-950 rounded-full overflow-hidden border border-slate-200 dark:border-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    targetCalc.requiredGpa >= 4.7
                      ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                      : 'bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500'
                  }`}
                  style={{ width: `${Math.min(100, (targetCalc.requiredGpa / 5) * 100)}%` }}
                />
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Recommended Grade Mix (Exact Minimum)
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-500/30 rounded-xl p-3">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Grade {targetCalc.mix.highLabel} Units
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
                    {targetCalc.mix.highUnits}
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Grade {targetCalc.mix.lowLabel} Units
                  </div>
                  <div className="text-2xl font-extrabold text-[#182B49] dark:text-slate-200 tabular-nums mt-0.5">
                    {targetCalc.mix.lowUnits}
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                At least{' '}
                <strong className="text-[#182B49] dark:text-white">
                  {targetCalc.mix.highUnits}u of {targetCalc.mix.highLabel}
                </strong>{' '}
                and{' '}
                <strong className="text-[#182B49] dark:text-white">
                  {targetCalc.mix.lowUnits}u of {targetCalc.mix.lowLabel}
                </strong>{' '}
                locks in {targetCalc.target.toFixed(2)}. Ceiling with all A&apos;s:{' '}
                <strong className="text-emerald-600 dark:text-emerald-400">
                  {targetCalc.maxAchievable.toFixed(2)}
                </strong>
                .
              </p>
            </div>
          </div>
        )}

        <div className="text-xs text-slate-500 border-t border-slate-200 dark:border-slate-800 pt-3">
          Formula: Required GPA = (Target × Final Denominator − Current Quality Points) ÷ Remaining Units
        </div>
      </div>
    </div>
  );
}