import { useState, useMemo } from 'react';
import { calcDividerOutput, calcLedResistor } from '../calcEngine';

export default function ResistorDividerTab() {
  const [vin, setVin] = useState(5);
  const [r1, setR1] = useState(10000);
  const [r2, setR2] = useState(18000);

  const [vSupply, setVSupply] = useState(3.3);
  const [vForward, setVForward] = useState(2.0);
  const [currentMa, setCurrentMa] = useState(5);

  const divider = useMemo(() => calcDividerOutput(vin, r1, r2), [vin, r1, r2]);
  const led = useMemo(
    () => calcLedResistor(vSupply, vForward, currentMa),
    [vSupply, vForward, currentMa]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-sm">
        <h2 className="text-sm font-extrabold text-[#182B49] dark:text-white">
          Voltage Divider (ADC Protection)
        </h2>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <label className="space-y-1">
            <span className="text-slate-500 dark:text-slate-400">Vin (V)</span>
            <input
              type="number"
              min="0"
              step="0.1"
              value={vin}
              onChange={(e) => setVin(e.target.value)}
              className="w-full rounded-lg px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-[#182B49] dark:text-white font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-500 dark:text-slate-400">R1 top (Ω)</span>
            <input
              type="number"
              min="0"
              step="100"
              value={r1}
              onChange={(e) => setR1(e.target.value)}
              className="w-full rounded-lg px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-[#182B49] dark:text-white font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-500 dark:text-slate-400">R2 bot (Ω)</span>
            <input
              type="number"
              min="0"
              step="100"
              value={r2}
              onChange={(e) => setR2(e.target.value)}
              className="w-full rounded-lg px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-[#182B49] dark:text-white font-mono"
            />
          </label>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 text-xs font-mono space-y-1">
          {divider ? (
            <>
              <div>
                Vout ={' '}
                <strong className="text-cyan-700 dark:text-cyan-300">
                  {divider.vout.toFixed(2)} V
                </strong>{' '}
                · Bleed: <strong>{divider.currentMa.toFixed(2)} mA</strong>
              </div>
              {divider.vout > 3.3 && (
                <div className="text-red-600 dark:text-red-400 font-sans font-semibold">
                  Above 3.3 V ADC limit — clamp or adjust R1/R2.
                </div>
              )}
            </>
          ) : (
            <span className="text-amber-700 dark:text-amber-300 font-sans">
              Enter non-negative numbers for Vin, R1, and R2.
            </span>
          )}
        </div>
      </div>

      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-sm">
        <h2 className="text-sm font-extrabold text-[#182B49] dark:text-white">
          LED Series Resistor (E24 + Power)
        </h2>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <label className="space-y-1">
            <span className="text-slate-500 dark:text-slate-400">Supply (V)</span>
            <input
              type="number"
              min="0"
              step="0.1"
              value={vSupply}
              onChange={(e) => setVSupply(e.target.value)}
              className="w-full rounded-lg px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-[#182B49] dark:text-white font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-500 dark:text-slate-400">Vf LED (V)</span>
            <input
              type="number"
              min="0"
              step="0.1"
              value={vForward}
              onChange={(e) => setVForward(e.target.value)}
              className="w-full rounded-lg px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-[#182B49] dark:text-white font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-500 dark:text-slate-400">Current (mA)</span>
            <input
              type="number"
              min="0"
              step="1"
              value={currentMa}
              onChange={(e) => setCurrentMa(e.target.value)}
              className="w-full rounded-lg px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-[#182B49] dark:text-white font-mono"
            />
          </label>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 text-xs font-mono space-y-1">
          {led ? (
            <>
              <div>
                Ideal: <strong>{Math.round(led.idealOhms)} Ω</strong> · E24:{' '}
                <strong className="text-emerald-700 dark:text-emerald-300">
                  {led.e24Ohms} Ω
                </strong>
              </div>
              <div>
                Actual: <strong>{led.actualCurrentMa.toFixed(1)} mA</strong> · Power:{' '}
                <strong className={led.powerMw > 250 ? 'text-red-600 dark:text-red-400' : ''}>
                  {led.powerMw.toFixed(1)} mW
                </strong>{' '}
                <span className="text-slate-500 dark:text-slate-400 font-sans">
                  ({led.powerMw > 250 ? 'use >1/4 W / heatsink' : '1/4 W rated OK'})
                </span>
              </div>
            </>
          ) : (
            <span className="text-amber-700 dark:text-amber-300 font-sans">
              Supply must exceed LED forward voltage and current must be &gt; 0 mA.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}