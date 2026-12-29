import { useState, useMemo } from 'react';
import { Binary, ArrowLeftRight, AlertCircle } from 'lucide-react';
import {
  convertBase,
  encodeDecimalToIeee754,
  parseRawToIeee754,
} from '../utils';

export default function BaseIeeeTab() {
  // Base Converter state
  const [baseInput, setBaseInput] = useState('213.625');
  const [fromBase, setFromBase] = useState(10);

  // IEEE-754 state
  const [ieeeDecInput, setIeeeDecInput] = useState('-12.625');
  const [ieeeRawInput, setIeeeRawInput] = useState('0xC14A0000');
  const [ieeeError, setIeeeError] = useState('');
  const [ieeeState, setIeeeState] = useState(() => encodeDecimalToIeee754('-12.625'));

  const baseResult = useMemo(
    () => convertBase(baseInput, fromBase),
    [baseInput, fromBase]
  );

  function handleEncodeDecimal(val) {
    setIeeeDecInput(val);
    const decoded = encodeDecimalToIeee754(val);
    if (decoded.error) {
      setIeeeError(decoded.error);
      return;
    }
    setIeeeError('');
    setIeeeState(decoded);
    setIeeeRawInput(decoded.hex);
  }

  function handleDecodeRaw(val) {
    setIeeeRawInput(val);
    const decoded = parseRawToIeee754(val);
    if (decoded.error) {
      setIeeeError(decoded.error);
      return;
    }
    setIeeeError('');
    setIeeeState(decoded);
    setIeeeDecInput(decoded.decimalDisplay);
  }

  function handleToggleBit(bitIdxFromLeft) {
    const shift = 31 - bitIdxFromLeft;
    const nextU32 = (ieeeState.u32 ^ (1 << shift)) >>> 0;
    const decoded = parseRawToIeee754(
      `0x${nextU32.toString(16).toUpperCase().padStart(8, '0')}`
    );
    if (!decoded.error) {
      setIeeeError('');
      setIeeeState(decoded);
      setIeeeRawInput(decoded.hex);
      setIeeeDecInput(decoded.decimalDisplay);
    }
  }

  const allBits = ieeeState.bin32.split('');

  return (
    <div className="space-y-5">
      {/* Section 1: Base Converter + Two's Complement */}
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-sky-600 text-white flex items-center justify-center shadow-xs">
            <ArrowLeftRight className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#182B49] dark:text-white">
              Multi-Base & Two&apos;s Complement Converter
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Supports BigInt integers, negative numbers, and fractional radix points (e.g. <code>1011.101</code>).
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs shrink-0">
            {[
              { id: 2, label: 'BIN (2)' },
              { id: 8, label: 'OCT (8)' },
              { id: 10, label: 'DEC (10)' },
              { id: 16, label: 'HEX (16)' },
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setFromBase(b.id)}
                className={`px-2.5 py-1.5 rounded-lg font-bold transition whitespace-nowrap ${
                  fromBase === b.id
                    ? 'bg-white text-cyan-700 shadow-2xs dark:bg-cyan-500/20 dark:text-cyan-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={baseInput}
            onChange={(e) => setBaseInput(e.target.value)}
            placeholder="Enter number..."
            aria-label="Number to convert"
            className="flex-1 font-mono text-sm font-bold rounded-xl px-3.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-white focus:outline-none focus:border-cyan-500"
          />
        </div>

        {baseResult.error ? (
          <div className="rounded-xl bg-red-50 border border-red-200 dark:bg-red-500/10 dark:border-red-500/35 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{baseResult.error}</span>
          </div>
        ) : baseResult.empty ? (
          <div className="text-xs text-slate-400 py-2">Enter a value above to convert.</div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: 'Binary (Base 2)', value: baseResult.bin, accent: 'border-emerald-200 dark:border-emerald-500/30' },
                { label: 'Octal (Base 8)', value: baseResult.oct, accent: 'border-amber-200 dark:border-amber-500/30' },
                { label: 'Decimal (Base 10)', value: baseResult.dec, accent: 'border-cyan-200 dark:border-cyan-500/30' },
                { label: 'Hexadecimal (Base 16)', value: baseResult.hex, accent: 'border-violet-200 dark:border-violet-500/30' },
              ].map((box) => (
                <div
                  key={box.label}
                  className={`rounded-xl bg-slate-50 dark:bg-slate-950 border p-3 space-y-1 ${box.accent}`}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {box.label}
                  </div>
                  <div className="font-mono text-sm font-extrabold text-[#182B49] dark:text-white break-all">
                    {box.value}
                  </div>
                </div>
              ))}
            </div>

            {baseResult.twos8 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl bg-slate-50/80 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-600 dark:text-slate-400">
                    8-bit Two&apos;s Comp
                  </span>
                  {baseResult.twos8.fits ? (
                    <span className="font-mono font-bold text-[#182B49] dark:text-cyan-200">
                      {baseResult.twos8.bin} ({baseResult.twos8.hex})
                    </span>
                  ) : (
                    <span className="text-slate-400">Out of 8-bit range</span>
                  )}
                </div>

                <div className="rounded-xl bg-slate-50/80 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-600 dark:text-slate-400">
                    16-bit Two&apos;s Comp
                  </span>
                  {baseResult.twos16.fits ? (
                    <span className="font-mono font-bold text-[#182B49] dark:text-cyan-200">
                      {baseResult.twos16.bin} ({baseResult.twos16.hex})
                    </span>
                  ) : (
                    <span className="text-slate-400">Out of 16-bit range</span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Section 2: Interactive IEEE-754 Single Precision */}
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white flex items-center justify-center shadow-xs">
              <Binary className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#182B49] dark:text-white">
                IEEE-754 Single-Precision (32-bit Float)
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Type a decimal or hex/binary pattern — or tap individual bits below to flip them live.
              </p>
            </div>
          </div>

          <span className="self-start text-[11px] font-semibold px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/35">
            {ieeeState.classification}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Decimal Value
            </label>
            <input
              type="text"
              value={ieeeDecInput}
              onChange={(e) => handleEncodeDecimal(e.target.value)}
              placeholder="e.g. -12.625, 3.14159, Infinity"
              className="w-full font-mono text-sm font-bold rounded-xl px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-white focus:outline-none focus:border-violet-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Hex / 32-bit Binary
            </label>
            <input
              type="text"
              value={ieeeRawInput}
              onChange={(e) => handleDecodeRaw(e.target.value)}
              placeholder="e.g. 0xC14A0000"
              className="w-full font-mono text-sm font-bold rounded-xl px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-white focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        {ieeeError && (
          <div className="rounded-xl bg-red-50 border border-red-200 dark:bg-red-500/10 dark:border-red-500/35 px-3.5 py-2 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{ieeeError}</span>
          </div>
        )}

        {/* Color Legend */}
        <div className="flex flex-wrap gap-3 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-300">
            <span className="w-2.5 h-2.5 rounded-xs bg-rose-500" />
            Sign (1 bit): {ieeeState.signBit}
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" />
            Exponent (8 bits): {ieeeState.expRaw} (unbiased {ieeeState.expRaw === 255 ? 'special' : ieeeState.unbiasedExp})
          </span>
          <span className="inline-flex items-center gap-1.5 text-cyan-700 dark:text-cyan-300">
            <span className="w-2.5 h-2.5 rounded-xs bg-cyan-500" />
            Mantissa (23 bits)
          </span>
        </div>

        {/* Interactive 32-Bit Strip */}
        <div className="overflow-x-auto pb-1">
          <div className="flex items-center gap-1 min-w-[680px]">
            {allBits.map((bit, idx) => {
              const isSign = idx === 0;
              const isExp = idx >= 1 && idx <= 8;
              const colorClass = isSign
                ? bit === '1'
                  ? 'bg-rose-500 text-white border-rose-600'
                  : 'bg-rose-50 text-rose-700 border-rose-300 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/40'
                : isExp
                ? bit === '1'
                  ? 'bg-amber-500 text-slate-950 border-amber-600'
                  : 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/40'
                : bit === '1'
                ? 'bg-cyan-500 text-slate-950 border-cyan-600'
                : 'bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-500/12 dark:text-cyan-300 dark:border-cyan-500/35';

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleToggleBit(idx)}
                  title={`Flip bit ${31 - idx}`}
                  className={`flex flex-col items-center justify-center w-6 h-10 rounded-md border font-mono text-xs font-extrabold transition active:scale-90 ${colorClass} ${
                    idx === 1 || idx === 9 ? 'ml-2' : ''
                  }`}
                >
                  <span>{bit}</span>
                </button>
              );
            })}
          </div>
          <div className="flex justify-between text-[10px] font-mono text-slate-400 min-w-[680px] mt-1 px-1">
            <span>bit 31</span>
            <span>bits 30..23 (bias 127)</span>
            <span>bits 22..0 (fraction)</span>
          </div>
        </div>

        {/* Formula Readout */}
        <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 text-xs font-mono text-[#182B49] dark:text-slate-200 break-all">
          <span className="text-slate-500 dark:text-slate-400">Formula: </span>
          <strong>{ieeeState.formula}</strong>
        </div>
      </div>
    </div>
  );
}