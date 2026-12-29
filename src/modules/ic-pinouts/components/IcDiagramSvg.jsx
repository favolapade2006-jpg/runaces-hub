import { useState } from 'react';
import { Cpu, AlertTriangle, Layers } from 'lucide-react';

const PIN_STYLES = {
  pwr: {
    pill: 'bg-red-100 text-red-900 border-red-300 dark:bg-red-950/70 dark:text-red-200 dark:border-red-700',
    dot: '#DC2626',
  },
  gnd: {
    pill: 'bg-slate-200 text-slate-900 border-slate-400 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-500',
    dot: '#475569',
  },
  comm: {
    pill: 'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950/70 dark:text-sky-200 dark:border-sky-700',
    dot: '#0284C7',
  },
  analog: {
    pill: 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700',
    dot: '#059669',
  },
  ctrl: {
    pill: 'bg-violet-100 text-violet-900 border-violet-300 dark:bg-violet-950/70 dark:text-violet-200 dark:border-violet-700',
    dot: '#7C3AED',
  },
  clk: {
    pill: 'bg-teal-100 text-teal-900 border-teal-300 dark:bg-teal-950/70 dark:text-teal-200 dark:border-teal-700',
    dot: '#0D9488',
  },
  warn: {
    pill: 'bg-amber-100 text-amber-950 border-amber-400 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-600',
    dot: '#D97706',
  },
  io: {
    pill: 'bg-slate-50 text-slate-900 border-slate-300 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-600',
    dot: '#182B49',
  },
};

function PinLegend() {
  const legend = [
    ['pwr', 'Power'],
    ['gnd', 'GND'],
    ['comm', 'UART/SPI/I2C/USB'],
    ['analog', 'ADC/DAC'],
    ['ctrl', 'RST/SWD/BOOT'],
    ['clk', 'Crystal/CLK'],
    ['warn', 'Caution/3.3V-Only'],
    ['io', 'GPIO/PWM'],
  ];
  return (
    <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200 dark:border-slate-700 text-[11px] font-medium">
      {legend.map(([key, label]) => (
        <span
          key={key}
          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: PIN_STYLES[key].dot }}
          />
          {label}
        </span>
      ))}
    </div>
  );
}

export default function IcDiagramSvg({ ic, selectedPin, onSelectPin }) {
  const [activeBankId, setActiveBankId] = useState(ic.banks?.[0]?.id || null);

  // Reset active bank cleanly if switching between HEADER_BANK MCUs
  const currentBank =
    ic.banks?.find((b) => b.id === activeBankId) || ic.banks?.[0] || null;

  // 1. HEADER_BANK — for Nucleo-144 / STM32H753ZI high-pin-count boards
  if (ic.package === 'HEADER_BANK' && ic.banks?.length) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#182B49] dark:text-sky-200">
            <Layers className="w-4 h-4" />
            <span>{ic.topBadge || 'Connector Banks'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ic.banks.map((bank) => {
              const active = bank.id === currentBank.id;
              return (
                <button
                  key={bank.id}
                  type="button"
                  onClick={() => setActiveBankId(bank.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
                    active
                      ? 'bg-[#182B49] text-white border-[#182B49] dark:bg-sky-500 dark:text-slate-950 dark:border-sky-400'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-700'
                  }`}
                >
                  {bank.label}
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300">
          {currentBank.description}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {currentBank.pins.map((p) => {
            const style = PIN_STYLES[p.type] || PIN_STYLES.io;
            const isSelected =
              selectedPin &&
              selectedPin.pin === p.pin &&
              selectedPin.name === p.name;
            return (
              <button
                key={`${currentBank.id}-${p.pin}-${p.name}`}
                type="button"
                onClick={() => onSelectPin(p)}
                className={`text-left flex items-center gap-3 px-3 py-2 rounded-lg border transition ${
                  style.pill
                } ${isSelected ? 'ring-2 ring-offset-1 ring-[#182B49] dark:ring-sky-400 dark:ring-offset-slate-900' : 'hover:brightness-95'}`}
              >
                <span className="font-mono text-xs font-bold min-w-[56px]">
                  {p.pin}
                </span>
                <span className="font-mono text-xs font-extrabold text-[#182B49] dark:text-white min-w-[52px]">
                  {p.name}
                </span>
                <span className="text-[11px] leading-snug opacity-90 truncate">
                  {p.role}
                </span>
              </button>
            );
          })}
        </div>

        <PinLegend />
      </div>
    );
  }

  // 2. SPECS_CARD — verified overview without guessing unverified LQFP-100/64 pin maps
  if (ic.package === 'SPECS_CARD') {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#182B49] dark:text-sky-200">
          <Cpu className="w-5 h-5" />
          <span>Peripheral Architecture Summary ({ic.packageLabel})</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ic.peripherals?.map((item) => (
            <div
              key={item.group}
              className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700"
            >
              <div className="text-xs font-bold uppercase tracking-wide text-[#182B49] dark:text-sky-300">
                {item.group}
              </div>
              <div className="mt-1 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {item.detail}
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-950 dark:text-amber-200">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            High-pin-count bare LQFP package ({ic.pinCount} pins). Pin numbers vary by package/PCB revision—confirm exact pin assignments in STM32CubeMX and the ST datasheet before laying out hardware.
          </span>
        </div>
      </div>
    );
  }

  // 3. BOARD — dual vertical silkscreen headers (Black Pill, Blue Pill, ESP32, Nano)
  if (ic.package === 'BOARD') {
    const left = ic.leftPins || [];
    const right = ic.rightPins || [];
    return (
      <div className="space-y-3">
        <div className="text-center">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold bg-[#182B49] text-white dark:bg-sky-500 dark:text-slate-950">
            {ic.topBadge || 'Top View (USB / Antenna ↑)'}
          </span>
        </div>

        <div className="flex justify-center overflow-x-auto pb-1">
          <div className="grid grid-cols-[minmax(115px,1fr)_minmax(76px,120px)_minmax(115px,1fr)] gap-1.5 items-stretch w-full max-w-[540px]">
            {/* Left Header */}
            <div className="flex flex-col gap-1">
              {left.map((p) => {
                const style = PIN_STYLES[p.type] || PIN_STYLES.io;
                const active = selectedPin?.pin === p.pin && selectedPin?.name === p.name;
                return (
                  <button
                    key={p.pin}
                    type="button"
                    onClick={() => onSelectPin(p)}
                    title={p.role}
                    className={`flex items-center justify-between gap-2 px-2.5 py-1 rounded-md border text-xs font-mono transition ${
                      style.pill
                    } ${active ? 'ring-2 ring-[#182B49] dark:ring-sky-400 font-extrabold' : 'hover:brightness-95'}`}
                  >
                    <span className="text-[10px] opacity-70">{p.pin}</span>
                    <span className="font-bold">{p.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Center PCB Body */}
            <div className="rounded-lg bg-[#182B49] dark:bg-slate-950 border-2 border-slate-700 flex flex-col items-center justify-center px-2 py-4 text-center text-white select-none">
              <Cpu className="w-6 h-6 text-sky-300 mb-2" />
              <div className="font-mono text-xs font-bold leading-tight break-words">
                {ic.shortName || ic.name}
              </div>
              <div className="mt-1.5 text-[10px] text-sky-200/80 font-mono">
                {ic.pinCount} Pins
              </div>
              <div className="mt-2 px-1.5 py-0.5 rounded bg-white/10 text-[9px] font-semibold">
                {ic.specs?.logic || 'Logic'}
              </div>
            </div>

            {/* Right Header */}
            <div className="flex flex-col gap-1">
              {right.map((p) => {
                const style = PIN_STYLES[p.type] || PIN_STYLES.io;
                const active = selectedPin?.pin === p.pin && selectedPin?.name === p.name;
                return (
                  <button
                    key={p.pin}
                    type="button"
                    onClick={() => onSelectPin(p)}
                    title={p.role}
                    className={`flex items-center justify-between gap-2 px-2.5 py-1 rounded-md border text-xs font-mono transition ${
                      style.pill
                    } ${active ? 'ring-2 ring-[#182B49] dark:ring-sky-400 font-extrabold' : 'hover:brightness-95'}`}
                  >
                    <span className="font-bold">{p.name}</span>
                    <span className="text-[10px] opacity-70">{p.pin}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {ic.bottomBadge && (
          <div className="text-center text-[11px] font-mono text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-md py-1 px-2">
            {ic.bottomBadge}
          </div>
        )}

        <PinLegend />
      </div>
    );
  }

  // 4. TO-220 / TO-92 discrete transistor & regulator packages
  if (ic.package === 'TO-220' || ic.package === 'TO-92') {
    const pins = ic.pins || [];
    return (
      <div className="flex flex-col items-center gap-3 py-4">
        {ic.tabNote && ic.package === 'TO-220' && (
          <div className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-950 border border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700">
            {ic.tabNote}
          </div>
        )}
        {ic.package === 'TO-92' && (
          <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            Flat Face (Front View)
          </div>
        )}
        <div
          className={`w-44 px-2 text-center flex items-center justify-center text-white font-mono font-bold text-sm ${
            ic.package === 'TO-220'
              ? 'h-24 rounded-md bg-slate-800 border-t-[10px] border-slate-400'
              : 'h-20 rounded-t-full bg-slate-800 border border-slate-600'
          }`}
        >
          {ic.shortName || ic.name}
        </div>
        <div className="flex gap-3">
          {pins.map((p) => {
            const style = PIN_STYLES[p.type] || PIN_STYLES.io;
            const active = selectedPin?.pin === p.pin;
            return (
              <button
                key={p.pin}
                type="button"
                onClick={() => onSelectPin(p)}
                title={p.role}
                className={`px-3 py-2 rounded-lg border font-mono text-xs transition ${style.pill} ${
                  active ? 'ring-2 ring-[#182B49] dark:ring-sky-400' : 'hover:brightness-95'
                }`}
              >
                <div className="font-bold">#{p.pin}</div>
                <div>{p.name}</div>
              </button>
            );
          })}
        </div>
        <PinLegend />
      </div>
    );
  }

  // 5. DIP (8 to 40 pins) — counter-clockwise numbering (top notch, pin 1 top-left)
  const pins = ic.pins || [];
  const half = Math.ceil(pins.length / 2);
  const leftDip = pins.slice(0, half);
  const rightDip = [...pins.slice(half)].reverse();

  return (
    <div className="space-y-3">
      <div className="flex justify-center overflow-x-auto pb-1">
        <div className="grid grid-cols-[minmax(108px,1fr)_minmax(76px,112px)_minmax(108px,1fr)] gap-1.5 items-stretch w-full max-w-[520px]">
          <div className="flex flex-col gap-1">
            {leftDip.map((p) => {
              const style = PIN_STYLES[p.type] || PIN_STYLES.io;
              const active = selectedPin?.pin === p.pin;
              return (
                <button
                  key={p.pin}
                  type="button"
                  onClick={() => onSelectPin(p)}
                  title={p.role}
                  className={`flex items-center justify-between gap-2 px-2.5 py-1 rounded-md border text-xs font-mono transition ${
                    style.pill
                  } ${active ? 'ring-2 ring-[#182B49] dark:ring-sky-400 font-extrabold' : 'hover:brightness-95'}`}
                >
                  <span className="text-[10px] opacity-75">{p.pin}</span>
                  <span className="font-bold">{p.name}</span>
                </button>
              );
            })}
          </div>

          {/* DIP IC Body w/ Top Orientation Notch */}
          <div className="relative rounded-md bg-slate-900 dark:bg-slate-950 border-2 border-slate-700 flex flex-col items-center justify-center px-2 py-4 text-center text-white select-none">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-3 rounded-b-full bg-slate-200 dark:bg-slate-700 border-x border-b border-slate-400" />
            <div
              className="absolute top-3 left-2.5 w-2 h-2 rounded-full bg-sky-300"
              title="Pin 1 marker"
            />
            <div className="font-mono text-xs font-bold leading-tight break-words">
              {ic.shortName || ic.name}
            </div>
            <div className="mt-1 text-[10px] text-slate-300 font-mono">
              DIP-{pins.length}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            {rightDip.map((p) => {
              const style = PIN_STYLES[p.type] || PIN_STYLES.io;
              const active = selectedPin?.pin === p.pin;
              return (
                <button
                  key={p.pin}
                  type="button"
                  onClick={() => onSelectPin(p)}
                  title={p.role}
                  className={`flex items-center justify-between gap-2 px-2.5 py-1 rounded-md border text-xs font-mono transition ${
                    style.pill
                  } ${active ? 'ring-2 ring-[#182B49] dark:ring-sky-400 font-extrabold' : 'hover:brightness-95'}`}
                >
                  <span className="font-bold">{p.name}</span>
                  <span className="text-[10px] opacity-75">{p.pin}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <PinLegend />
    </div>
  );
}