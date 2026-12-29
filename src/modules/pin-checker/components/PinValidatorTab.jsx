import { useState, useMemo, useEffect } from 'react';
import {
  Plus,
  Trash2,
  ShieldAlert,
  AlertTriangle,
  Info,
  CheckCircle2,
  Zap,
  RotateCcw,
  Wifi,
} from 'lucide-react';
import { MCU_BOARD_FAMILIES, MCU_BOARD_PROFILES } from '../mcuBoards';
import { analyzePinPlan, resolveBoardPin } from '../checkEngine';

const STORAGE_KEY = 'compeng_pin_checker_v2';

const BOARD_MAP = Object.fromEntries(MCU_BOARD_PROFILES.map((b) => [b.id, b]));

const ROLE_OPTIONS = [
  { id: 'input', label: 'Digital Input' },
  { id: 'output', label: 'Digital Output' },
  { id: 'analog', label: 'Analog / ADC Input' },
  { id: 'i2c', label: 'I2C (SDA / SCL)' },
  { id: 'spi', label: 'SPI (SCK / MOSI / MISO / CS)' },
  { id: 'uart', label: 'UART (TX / RX)' },
  { id: 'pwm', label: 'PWM Output' },
];

const VOLTAGE_OPTIONS = [
  { id: '3.3V', label: '3.3 V' },
  { id: '5V', label: '5 V' },
  { id: '1.8V', label: '1.8 V' },
];

const LAB_PRESETS = [
  {
    id: 'h753-traps',
    label: 'STM32H753ZI Traps',
    boardId: 'stm32h753zi',
    usesWifi: false,
    wires: [
      { label: '5V Uno Shield SCK', pin: 'D13', role: 'spi', deviceVoltage: '5V', usesPullup: false, currentMa: 0 },
      { label: 'External Status LED', pin: 'PA5', role: 'output', deviceVoltage: '3.3V', usesPullup: false, currentMa: 12 },
      { label: 'Low-Z Analog Sensor', pin: 'A2', role: 'analog', deviceVoltage: '3.3V', usesPullup: false, currentMa: 3 },
      { label: 'OLED I2C SDA', pin: 'D14', role: 'i2c', deviceVoltage: '3.3V', usesPullup: false, currentMa: 1 },
    ],
  },
  {
    id: 'esp32-bugs',
    label: 'ESP32 Classic Mistakes',
    boardId: 'esp32-devkit-v1',
    usesWifi: true,
    wires: [
      { label: 'Relay Control', pin: 'GPIO34', role: 'output', deviceVoltage: '3.3V', usesPullup: false, currentMa: 10 },
      { label: 'Pushbutton Input', pin: 'GPIO35', role: 'input', deviceVoltage: '3.3V', usesPullup: true, currentMa: 1 },
      { label: 'HC-SR04 Echo (5V)', pin: 'GPIO12', role: 'input', deviceVoltage: '5V', usesPullup: false, currentMa: 1 },
      { label: 'LDR Voltage Divider', pin: 'GPIO4', role: 'analog', deviceVoltage: '3.3V', usesPullup: false, currentMa: 1 },
    ],
  },
  {
    id: 's3-psram',
    label: 'ESP32-S3 PSRAM Crash',
    boardId: 'esp32-s3-devkitc-1',
    usesWifi: false,
    wires: [
      { label: 'SPI Chip Select', pin: 'GPIO35', role: 'spi', deviceVoltage: '3.3V', usesPullup: false, currentMa: 2 },
      { label: 'Boot-Pin Status LED', pin: 'GPIO0', role: 'output', deviceVoltage: '3.3V', usesPullup: false, currentMa: 5 },
      { label: 'GPS TX Module', pin: 'GPIO43', role: 'uart', deviceVoltage: '3.3V', usesPullup: false, currentMa: 1 },
    ],
  },
  {
    id: 'mega-i2c',
    label: 'Mega 2560 I2C Trap',
    boardId: 'arduino-mega-2560',
    usesWifi: false,
    wires: [
      { label: 'OLED Display SDA', pin: 'A4', role: 'i2c', deviceVoltage: '5V', usesPullup: false, currentMa: 1 },
      { label: 'BMP280 (3.3V Sensor)', pin: 'D20', role: 'i2c', deviceVoltage: '3.3V', usesPullup: false, currentMa: 1 },
      { label: 'High-Current LED', pin: 'D5', role: 'output', deviceVoltage: '5V', usesPullup: false, currentMa: 45 },
    ],
  },
  {
    id: 'pic18-clash',
    label: 'PIC18F4550 Bus Clash',
    boardId: 'pic18f4550',
    usesWifi: false,
    wires: [
      { label: 'OLED Display SDA', pin: 'RB0', role: 'i2c', deviceVoltage: '5V', usesPullup: false, currentMa: 1 },
      { label: 'SD Card SPI SDO', pin: 'RC7', role: 'spi', deviceVoltage: '5V', usesPullup: false, currentMa: 2 },
      { label: 'Piezo Buzzer', pin: 'RC4', role: 'output', deviceVoltage: '5V', usesPullup: false, currentMa: 10 },
    ],
  },
];

const INITIAL_PRESET = LAB_PRESETS[0];

function makeWireId() {
  return `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function defaultVoltageStr(board) {
  return board.logicVoltage >= 4.5 ? '5V' : '3.3V';
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && BOARD_MAP[parsed.boardId] && Array.isArray(parsed.wires)) {
      return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export default function PinValidatorTab() {
  const saved = useMemo(() => loadSavedState(), []);
  const [selectedFamily, setSelectedFamily] = useState('All');
  const [boardId, setBoardId] = useState(saved?.boardId || INITIAL_PRESET.boardId);
  const [usesWifi, setUsesWifi] = useState(saved?.usesWifi ?? INITIAL_PRESET.usesWifi);
  const [wires, setWires] = useState(
    saved?.wires || INITIAL_PRESET.wires.map((w) => ({ ...w, id: makeWireId() }))
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ boardId, usesWifi, wires }));
    } catch {
      // Ignore storage quota errors
    }
  }, [boardId, usesWifi, wires]);

  const familyBoards = useMemo(
    () =>
      selectedFamily === 'All'
        ? MCU_BOARD_PROFILES
        : MCU_BOARD_PROFILES.filter((b) => b.family === selectedFamily),
    [selectedFamily]
  );

  const board = BOARD_MAP[boardId] || MCU_BOARD_PROFILES[0];

  const assignments = useMemo(
    () =>
      wires.map((w) => ({
        pin: w.pin,
        label: w.label,
        deviceVoltage: w.deviceVoltage,
        role: w.role,
        isOutput: w.role === 'output' || w.role === 'pwm',
        isAnalog: w.role === 'analog',
        isI2c: w.role === 'i2c',
        usesPullup: Boolean(w.usesPullup),
        currentMa: Number(w.currentMa) || 0,
      })),
    [wires]
  );

  const issues = useMemo(
    () => analyzePinPlan(board, assignments, { usesWifi }),
    [board, assignments, usesWifi]
  );

  const stats = useMemo(() => {
    let errorCount = 0;
    let warnCount = 0;
    let infoCount = 0;
    for (const issue of issues) {
      if (issue.severity === 'error') errorCount += 1;
      else if (issue.severity === 'warn') warnCount += 1;
      else infoCount += 1;
    }
    const totalMa = wires.reduce(
      (sum, w) => (String(w.pin || '').trim() ? sum + Math.max(0, Number(w.currentMa) || 0) : sum),
      0
    );
    return { errorCount, warnCount, infoCount, totalMa };
  }, [issues, wires]);

  const totalBudget = board.totalMaAbs || 100;
  const budgetPct = Math.min(100, Math.round((stats.totalMa / totalBudget) * 100));

  function switchBoard(nextBoardId) {
    const nextBoard = BOARD_MAP[nextBoardId];
    if (!nextBoard) return;
    setBoardId(nextBoardId);
    if (nextBoard.family !== 'ESP32') setUsesWifi(false);
    const defaultPin = nextBoard.pins?.[0]?.id || '';
    setWires([
      {
        id: makeWireId(),
        label: 'Sensor Signal',
        pin: defaultPin,
        role: 'input',
        deviceVoltage: defaultVoltageStr(nextBoard),
        usesPullup: false,
        currentMa: 1,
      },
    ]);
  }

  function handleFamilyChange(fam) {
    setSelectedFamily(fam);
    if (fam !== 'All' && board.family !== fam) {
      const first = MCU_BOARD_PROFILES.find((b) => b.family === fam);
      if (first) switchBoard(first.id);
    }
  }

  function applyPreset(preset) {
    setSelectedFamily('All');
    setBoardId(preset.boardId);
    setUsesWifi(Boolean(preset.usesWifi));
    setWires(preset.wires.map((w) => ({ ...w, id: makeWireId() })));
  }

  function addWire() {
    const usedCanonical = new Set(
      wires
        .map((w) => {
          const m = resolveBoardPin(board, w.pin);
          return m ? m.id : String(w.pin || '').trim().toUpperCase();
        })
        .filter(Boolean)
    );
    const freePin =
      board.pins?.find(
        (p) => !usedCanonical.has(p.id) && !(p.flags || []).includes('psram_reserved')
      )?.id ||
      board.pins?.[0]?.id ||
      '';
    setWires((prev) => [
      ...prev,
      {
        id: makeWireId(),
        label: `Signal ${prev.length + 1}`,
        pin: freePin,
        role: 'output',
        deviceVoltage: defaultVoltageStr(board),
        usesPullup: false,
        currentMa: 2,
      },
    ]);
  }

  function updateWire(id, patch) {
    setWires((prev) => prev.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  }

  function removeWire(id) {
    setWires((prev) => prev.filter((w) => w.id !== id));
  }

  const busEntries = board.buses ? Object.entries(board.buses) : [];
  const datalistId = `pin-options-${board.id}`;
  const toleranceLabel =
    board.fiveVoltMode === 'native5v'
      ? '5 V Native'
      : board.fiveVoltMode === 'mixed'
      ? 'Mixed (FT + 3.3 V-only)'
      : '3.3 V ONLY';

  return (
    <div className="space-y-4">
      {/* Board Selector, Family Filter & Context Controls */}
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {MCU_BOARD_FAMILIES.map((fam) => (
            <button
              key={fam}
              type="button"
              onClick={() => handleFamilyChange(fam)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition ${
                selectedFamily === fam
                  ? 'bg-[#182B49] text-white border-[#182B49] dark:bg-cyan-500 dark:text-slate-950 dark:border-cyan-400'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-800'
              }`}
            >
              {fam}
            </button>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1">
            <select
              value={board.id}
              onChange={(e) => switchBoard(e.target.value)}
              className="w-full sm:max-w-md rounded-xl px-3.5 py-2 text-xs font-bold bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              {familyBoards.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} — {b.logicVoltage} V{b.partialPinMap ? ' (partial map)' : ''}
                </option>
              ))}
            </select>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              <span className="px-2 py-1 rounded-lg bg-cyan-50 text-cyan-800 border border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/35">
                {board.logicVoltage} V · {toleranceLabel}
              </span>
              <span className="px-2 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 font-mono">
                {board.perPinMaRec} mA rec / {board.perPinMaAbs} mA abs
              </span>
            </div>
          </div>

          {board.family === 'ESP32' && (
            <button
              type="button"
              onClick={() => setUsesWifi((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition shrink-0 ${
                usesWifi
                  ? 'bg-violet-100 text-violet-900 border-violet-400 dark:bg-violet-500/20 dark:text-violet-200 dark:border-violet-400/60'
                  : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800'
              }`}
            >
              <Wifi className="w-3.5 h-3.5" />
              <span>Wi-Fi {usesWifi ? 'ON (ADC2 flagged)' : 'OFF'}</span>
            </button>
          )}
        </div>

        {/* Default Buses Quick Strip */}
        {busEntries.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-[11px] pt-2 border-t border-slate-100 dark:border-slate-800">
            {busEntries.map(([bus, vals]) => (
              <div
                key={bus}
                className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800"
              >
                <span className="uppercase font-extrabold text-[#182B49] dark:text-cyan-300 mr-1.5">
                  {bus}:
                </span>
                <span className="font-mono text-slate-600 dark:text-slate-300">
                  {vals.join(' · ')}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
            Test a Lab Bug:
          </span>
          {LAB_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-violet-50/80 hover:bg-violet-100 text-violet-800 border border-violet-200 dark:bg-violet-500/12 dark:text-violet-300 dark:border-violet-500/35 transition"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Status Summary KPI Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-red-200/80 dark:border-red-500/30 p-3.5 shadow-sm">
          <div className="text-[10px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
            Errors / Hazards
          </div>
          <div className="text-2xl font-extrabold text-red-700 dark:text-red-300 tabular-nums mt-0.5">
            {stats.errorCount}
          </div>
        </div>

        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-amber-200/80 dark:border-amber-500/30 p-3.5 shadow-sm">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Warnings
          </div>
          <div className="text-2xl font-extrabold text-amber-700 dark:text-amber-300 tabular-nums mt-0.5">
            {stats.warnCount}
          </div>
        </div>

        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-sky-200/80 dark:border-sky-500/30 p-3.5 shadow-sm">
          <div className="text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            Info Notes
          </div>
          <div className="text-2xl font-extrabold text-sky-700 dark:text-sky-300 tabular-nums mt-0.5">
            {stats.infoCount}
          </div>
        </div>

        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-3.5 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Zap className="w-3 h-3 text-cyan-500" />
              GPIO Load
            </span>
            <span className="tabular-nums font-mono">
              {stats.totalMa} / {totalBudget} mA
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                stats.totalMa > totalBudget
                  ? 'bg-red-500'
                  : budgetPct > 75
                  ? 'bg-amber-500'
                  : 'bg-gradient-to-r from-emerald-500 to-cyan-500'
              }`}
              style={{ width: `${budgetPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Split: Connections Table + Diagnostics */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <datalist id={datalistId}>
          {(board.pins || []).flatMap((p) => [
            <option key={`${p.id}-main`} value={p.id}>
              {p.role}
            </option>,
            ...(p.alt || []).map((alias) => (
              <option key={`${p.id}-${alias}`} value={alias}>
                Alias of {p.id} — {p.role}
              </option>
            )),
          ])}
        </datalist>

        {/* Wiring Table */}
        <div className="xl:col-span-7 rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-950/40">
            <span className="text-xs font-bold text-[#182B49] dark:text-white">
              Connections on {board.shortName} ({wires.length})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setWires([])}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-white border border-slate-200 text-slate-600 hover:text-red-600 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400"
              >
                <RotateCcw className="w-3 h-3" />
                Clear
              </button>
              <button
                type="button"
                onClick={addWire}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-cyan-600 to-indigo-600 text-white hover:opacity-95 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Wire
              </button>
            </div>
          </div>

          {wires.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No connections yet. Click <strong>Add Wire</strong> or pick a lab preset above.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {wires.map((w) => {
                const matched = resolveBoardPin(board, w.pin);
                return (
                  <div key={w.id} className="p-3.5 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={w.label}
                        onChange={(e) => updateWire(w.id, { label: e.target.value })}
                        placeholder="Component / signal name"
                        className="flex-1 text-xs font-bold rounded-lg px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-[#182B49] dark:text-white focus:outline-none focus:border-cyan-500"
                      />
                      <label className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={Boolean(w.usesPullup)}
                          onChange={(e) => updateWire(w.id, { usesPullup: e.target.checked })}
                          className="accent-cyan-600"
                        />
                        Pull-up
                      </label>
                      <button
                        type="button"
                        onClick={() => removeWire(w.id)}
                        aria-label={`Remove ${w.label}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-semibold uppercase text-slate-400">
                          Pin / Alias
                        </span>
                        <input
                          type="text"
                          list={datalistId}
                          value={w.pin}
                          onChange={(e) => updateWire(w.id, { pin: e.target.value })}
                          placeholder="e.g. D13, PA5"
                          className="w-full font-mono text-xs font-bold rounded-lg px-2.5 py-1.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-cyan-200 focus:outline-none focus:border-cyan-500"
                        />
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[10px] font-semibold uppercase text-slate-400">Role</span>
                        <select
                          value={w.role}
                          onChange={(e) => updateWire(w.id, { role: e.target.value })}
                          className="w-full text-xs rounded-lg px-2 py-1.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-slate-200"
                        >
                          {ROLE_OPTIONS.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[10px] font-semibold uppercase text-slate-400">
                          Device V
                        </span>
                        <select
                          value={w.deviceVoltage}
                          onChange={(e) => updateWire(w.id, { deviceVoltage: e.target.value })}
                          className="w-full font-mono text-xs rounded-lg px-2 py-1.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-slate-200"
                        >
                          {VOLTAGE_OPTIONS.map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[10px] font-semibold uppercase text-slate-400">
                          Load (mA)
                        </span>
                        <input
                          type="number"
                          min="0"
                          max="1000"
                          step="1"
                          value={w.currentMa}
                          onChange={(e) => updateWire(w.id, { currentMa: e.target.value })}
                          className="w-full font-mono text-xs rounded-lg px-2.5 py-1.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-slate-200"
                        />
                      </div>
                    </div>

                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      {matched ? (
                        <span>
                          → <strong className="text-[#182B49] dark:text-sky-300">{matched.id}</strong>
                          {matched.alt?.length > 0 ? ` (${matched.alt.join(', ')})` : ''} · {matched.role}
                        </span>
                      ) : String(w.pin || '').trim() ? (
                        <span className="text-amber-700 dark:text-amber-400">
                          Pin not listed in quick profile — verify against datasheet.
                        </span>
                      ) : (
                        <span>Enter or pick a board pin above.</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Diagnostics Feed */}
        <div className="xl:col-span-5 space-y-3">
          <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#182B49] dark:text-white">
              Pre-Power Safety Report
            </h2>

            {wires.length === 0 ? (
              <div className="rounded-xl bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 p-4 text-xs text-slate-500 dark:text-slate-400">
                Add at least one connection on the left to run automated pin, voltage, and current checks.
              </div>
            ) : (
              <>
                {stats.errorCount === 0 && stats.warnCount === 0 && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-500/12 dark:border-emerald-500/35 p-4 flex items-start gap-2.5 text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    <div className="text-xs space-y-1">
                      <div className="font-bold">No hazards or warnings detected</div>
                      <p className="opacity-90">
                        All wires look clean for {board.shortName}. Always verify common GND continuity before powering up.
                      </p>
                    </div>
                  </div>
                )}

                {issues.length > 0 && (
                  <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                    {issues.map((issue, idx) => {
                      const isErr = issue.severity === 'error';
                      const isWarn = issue.severity === 'warn';
                      const Icon = isErr ? ShieldAlert : isWarn ? AlertTriangle : Info;
                      const style = isErr
                        ? 'bg-red-50 border-red-200 text-red-900 dark:bg-red-500/12 dark:border-red-500/35 dark:text-red-200'
                        : isWarn
                        ? 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-500/12 dark:border-amber-500/35 dark:text-amber-200'
                        : 'bg-sky-50 border-sky-200 text-sky-900 dark:bg-sky-500/12 dark:border-sky-500/35 dark:text-sky-200';

                      return (
                        <div
                          key={`${issue.severity}-${issue.title}-${idx}`}
                          className={`rounded-xl border p-3 text-xs space-y-1 ${style}`}
                        >
                          <div className="flex items-start gap-2">
                            <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                            <div className="space-y-1 flex-1 min-w-0">
                              <div className="font-extrabold">{issue.title}</div>
                              <p className="text-[11px] leading-relaxed opacity-90">
                                {issue.detail}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>

          {board.warnings?.length > 0 && (
            <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{board.shortName} Board Watch-Outs</span>
              </div>
              <ul className="list-disc pl-4 space-y-1 text-[11px] text-amber-950 dark:text-amber-100/90">
                {board.warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}