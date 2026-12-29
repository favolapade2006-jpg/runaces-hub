import { useState, useMemo } from 'react';
import { Clock, Gauge, Flame, AlertTriangle } from 'lucide-react';
import { GOTCHA_SUMMARY } from '../data';

export default function LabHelpersTab() {
  // NE555 state
  const [r1K, setR1K] = useState(10);
  const [r2K, setR2K] = useState(100);
  const [capUf, setCapUf] = useState(10);

  // LM317 state
  const [lmVin, setLmVin] = useState(12);
  const [lmR1, setLmR1] = useState(240);
  const [lmR2, setLmR2] = useState(470);
  const [lmLoadMa, setLmLoadMa] = useState(300);

  const timerCalc = useMemo(() => {
    const r1 = Math.max(0.01, Number(r1K) || 0) * 1000;
    const r2 = Math.max(0.01, Number(r2K) || 0) * 1000;
    const c = Math.max(0.0001, Number(capUf) || 0) * 1e-6;

    const tHigh = Math.LN2 * (r1 + r2) * c;
    const tLow = Math.LN2 * r2 * c;
    const period = tHigh + tLow;
    const freq = period > 0 ? 1 / period : 0;
    const duty = period > 0 ? (tHigh / period) * 100 : 0;

    // Monostable uses R1 and C
    const monoPulse = Math.log(3) * r1 * c;

    return { tHigh, tLow, period, freq, duty, monoPulse };
  }, [r1K, r2K, capUf]);

  const lmCalc = useMemo(() => {
    const r1 = Math.max(1, Number(lmR1) || 240);
    const r2 = Math.max(0, Number(lmR2) || 0);
    const vin = Math.max(0, Number(lmVin) || 0);
    const loadA = Math.max(0, Number(lmLoadMa) || 0) / 1000;

    const vout = 1.25 * (1 + r2 / r1);
    const headroom = vin - vout;
    const dropOutOk = headroom >= 2.5;
    const powerW = Math.max(0, headroom) * loadA;

    return { vout, headroom, dropOutOk, powerW };
  }, [lmVin, lmR1, lmR2, lmLoadMa]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* NE555 Timer Calculator */}
        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-xs">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#182B49] dark:text-white">
                NE555 Astable & Monostable Helper
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Uses exact ln(2) timing (≈ 1.44 / [(R₁ + 2R₂)C]) and ln(3) R₁C for monostable.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-500">R₁ (kΩ)</label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={r1K}
                onChange={(e) => setR1K(e.target.value)}
                className="w-full font-mono font-bold rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-500">R₂ (kΩ)</label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={r2K}
                onChange={(e) => setR2K(e.target.value)}
                className="w-full font-mono font-bold rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-500">C (µF)</label>
              <input
                type="number"
                min="0.001"
                step="0.1"
                value={capUf}
                onChange={(e) => setCapUf(e.target.value)}
                className="w-full font-mono font-bold rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-amber-50 dark:bg-amber-500/12 border border-amber-200 dark:border-amber-500/35 p-3">
              <div className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300">
                Astable Frequency
              </div>
              <div className="font-mono text-lg font-extrabold text-[#182B49] dark:text-white mt-0.5">
                {timerCalc.freq >= 1000
                  ? `${(timerCalc.freq / 1000).toFixed(2)} kHz`
                  : `${timerCalc.freq.toFixed(3)} Hz`}
              </div>
            </div>
            <div className="rounded-xl bg-cyan-50 dark:bg-cyan-500/12 border border-cyan-200 dark:border-cyan-500/35 p-3">
              <div className="text-[10px] font-bold uppercase text-cyan-700 dark:text-cyan-300">
                Duty Cycle
              </div>
              <div className="font-mono text-lg font-extrabold text-[#182B49] dark:text-white mt-0.5">
                {timerCalc.duty.toFixed(1)}%
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
              <div className="text-[10px] font-bold uppercase text-slate-500">HIGH / LOW Time</div>
              <div className="font-mono text-xs font-bold text-[#182B49] dark:text-slate-200 mt-0.5">
                {(timerCalc.tHigh * 1000).toFixed(1)} ms / {(timerCalc.tLow * 1000).toFixed(1)} ms
              </div>
            </div>
            <div className="rounded-xl bg-violet-50 dark:bg-violet-500/12 border border-violet-200 dark:border-violet-500/35 p-3">
              <div className="text-[10px] font-bold uppercase text-violet-700 dark:text-violet-300">
                Monostable (R₁ · C)
              </div>
              <div className="font-mono text-xs font-bold text-[#182B49] dark:text-white mt-0.5">
                {timerCalc.monoPulse >= 1
                  ? `${timerCalc.monoPulse.toFixed(3)} s`
                  : `${(timerCalc.monoPulse * 1000).toFixed(1)} ms`}
              </div>
            </div>
          </div>
        </div>

        {/* LM317 Calculator */}
        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-500 to-pink-600 text-white flex items-center justify-center shadow-xs">
              <Gauge className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#182B49] dark:text-white">
                LM317 Voltage & Thermal Check
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                VOUT ≈ 1.25 × (1 + R₂ / R₁) · ignores tiny I_adj · R₂ term (~50 µA · R₂).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-500">VIN (V)</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={lmVin}
                onChange={(e) => setLmVin(e.target.value)}
                className="w-full font-mono font-bold rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-500">R₁ (Ω)</label>
              <input
                type="number"
                min="10"
                step="10"
                value={lmR1}
                onChange={(e) => setLmR1(e.target.value)}
                className="w-full font-mono font-bold rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-500">R₂ (Ω)</label>
              <input
                type="number"
                min="0"
                step="10"
                value={lmR2}
                onChange={(e) => setLmR2(e.target.value)}
                className="w-full font-mono font-bold rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-500">Load (mA)</label>
              <input
                type="number"
                min="0"
                step="10"
                value={lmLoadMa}
                onChange={(e) => setLmLoadMa(e.target.value)}
                className="w-full font-mono font-bold rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/12 border border-emerald-200 dark:border-emerald-500/35 p-3">
              <div className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                Target VOUT
              </div>
              <div className="font-mono text-lg font-extrabold text-[#182B49] dark:text-white mt-0.5">
                {lmCalc.vout.toFixed(2)} V
              </div>
            </div>
            <div
              className={`rounded-xl border p-3 ${
                lmCalc.powerW >= 1.5
                  ? 'bg-red-50 border-red-200 dark:bg-red-500/12 dark:border-red-500/35'
                  : lmCalc.powerW >= 0.8
                  ? 'bg-amber-50 border-amber-200 dark:bg-amber-500/12 dark:border-amber-500/35'
                  : 'bg-slate-50 border-slate-200 dark:bg-slate-950 dark:border-slate-800'
              }`}
            >
              <div className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300 inline-flex items-center gap-1">
                <Flame className="w-3 h-3 text-orange-500" />
                Heat Dissipated
              </div>
              <div className="font-mono text-lg font-extrabold text-[#182B49] dark:text-white mt-0.5">
                {lmCalc.powerW.toFixed(2)} W
              </div>
            </div>
          </div>

          {!lmCalc.dropOutOk && (
            <div className="rounded-xl bg-red-50 border border-red-200 dark:bg-red-500/12 dark:border-red-500/35 px-3 py-2 text-xs text-red-800 dark:text-red-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Insufficient headroom ({lmCalc.headroom.toFixed(2)} V). LM317 needs VIN − VOUT ≥ ~2.5–3 V to regulate cleanly.
              </span>
            </div>
          )}

          {lmCalc.dropOutOk && lmCalc.powerW >= 1.0 && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 dark:bg-amber-500/12 dark:border-amber-500/35 px-3 py-2 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <Flame className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Bare TO-220 will run very hot at {lmCalc.powerW.toFixed(2)} W. Bolt on a heatsink (isolate the tab — remember LM317&apos;s tab is VOUT!).
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Non-Standard Power Pin & Swap Cheat Table */}
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-red-50/60 dark:bg-red-500/10 flex items-center gap-2 text-xs font-extrabold text-red-800 dark:text-red-300">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Common Lab Pin-Trap Quick Table (Read Before Powering On!)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100 dark:bg-slate-950 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-2.5">Component</th>
                <th className="px-3 py-2.5">What Students Assume</th>
                <th className="px-3 py-2.5">Actual Pinout</th>
                <th className="px-4 py-2.5">What Happens If Swapped</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {GOTCHA_SUMMARY.map((row) => (
                <tr key={row.part} className="hover:bg-slate-50 dark:hover:bg-slate-800/35">
                  <td className="px-4 py-2.5 font-mono font-extrabold text-[#182B49] dark:text-white whitespace-nowrap">
                    {row.part}
                  </td>
                  <td className="px-3 py-2.5 text-slate-500 dark:text-slate-400">
                    {row.normal}
                  </td>
                  <td className="px-3 py-2.5 font-mono font-bold text-red-700 dark:text-red-300">
                    {row.actual}
                  </td>
                  <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">
                    {row.impact}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}