import { useState, useMemo } from 'react';
import { calcNe555Astable } from '../calcEngine';

const DECOUPLING_NOTES = [
  'Place a 100 nF (0.1 µF) X7R ceramic bypass capacitor within a few mm of every VDD/VCC pin pair.',
  'Pair rail entries with a 10 µF bulk capacitor (tantalum/ceramic/electrolytic) to absorb current steps.',
  'Keep analog/ADC reference rails (AVDD/VREF) filtered and separated from noisy digital switching.',
  'Never rely on a single shared capacitor across a breadboard power rail for high-edge-rate MCUs.',
];

export default function DecouplingTimerTab() {
  const [r1K, setR1K] = useState(10);
  const [r2K, setR2K] = useState(47);
  const [cUf, setCUf] = useState(10);

  const timer = useMemo(
    () => calcNe555Astable(r1K, r2K, cUf),
    [r1K, r2K, cUf]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-sm">
        <h2 className="text-sm font-extrabold text-[#182B49] dark:text-white">
          NE555 Astable Timer
        </h2>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <label className="space-y-1">
            <span className="text-slate-500 dark:text-slate-400">R1 (kΩ)</span>
            <input
              type="number"
              min="0"
              step="1"
              value={r1K}
              onChange={(e) => setR1K(e.target.value)}
              className="w-full rounded-lg px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-[#182B49] dark:text-white font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-500 dark:text-slate-400">R2 (kΩ)</span>
            <input
              type="number"
              min="0"
              step="1"
              value={r2K}
              onChange={(e) => setR2K(e.target.value)}
              className="w-full rounded-lg px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-[#182B49] dark:text-white font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-500 dark:text-slate-400">C (µF)</span>
            <input
              type="number"
              min="0"
              step="0.1"
              value={cUf}
              onChange={(e) => setCUf(e.target.value)}
              className="w-full rounded-lg px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-[#182B49] dark:text-white font-mono"
            />
          </label>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 text-xs font-mono space-y-1">
          {timer ? (
            <>
              <div>
                Frequency:{' '}
                <strong className="text-cyan-700 dark:text-cyan-300">
                  {timer.freqHz >= 1000
                    ? `${(timer.freqHz / 1000).toFixed(2)} kHz`
                    : `${timer.freqHz.toFixed(2)} Hz`}
                </strong>{' '}
                · Duty: <strong>{timer.dutyCyclePct.toFixed(1)}%</strong>
              </div>
              <div className="text-slate-600 dark:text-slate-400">
                t_HIGH: {timer.tHighMs.toFixed(1)} ms · t_LOW: {timer.tLowMs.toFixed(1)} ms · Period:{' '}
                {timer.periodMs.toFixed(1)} ms
              </div>
            </>
          ) : (
            <span className="text-amber-700 dark:text-amber-300 font-sans">
              Enter non-negative R1/R2 and C &gt; 0 µF.
            </span>
          )}
        </div>
      </div>

      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 shadow-sm">
        <h2 className="text-sm font-extrabold text-[#182B49] dark:text-white">
          Decoupling &amp; Bypass Rules
        </h2>
        <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
          {DECOUPLING_NOTES.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}