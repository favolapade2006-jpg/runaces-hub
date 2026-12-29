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
} from 'lucide-react';
import {
  BOARDS,
  ROLES,
  VOLTAGE_OPTIONS,
  PRESET_CIRCUITS,
} from '../data';
import { analyzeWiring } from '../checker';

const STORAGE_KEY = 'compeng_pin_checker_v1';

const INITIAL_PRESET = PRESET_CIRCUITS[0];

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && BOARDS[parsed.boardId] && Array.isArray(parsed.wires)) {
      return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function makeWireId() {
  return `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export default function PinValidatorTab() {
  const saved = useMemo(() => loadSavedState(), []);
  const [boardId, setBoardId] = useState(saved?.boardId || INITIAL_PRESET.boardId);
  const [toggles, setToggles] = useState(saved?.toggles || INITIAL_PRESET.toggles);
  const [wires, setWires] = useState(
    saved?.wires || INITIAL_PRESET.wires.map((w) => ({ ...w, id: makeWireId() }))
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ boardId, toggles, wires }));
    } catch {
      // Ignore storage quota errors
    }
  }, [boardId, toggles, wires]);

  const board = BOARDS[boardId];
  const analysis = useMemo(
    () => analyzeWiring(boardId, wires, toggles),
    [boardId, wires, toggles]
  );

  function switchBoard(nextBoardId) {
    const nextBoard = BOARDS[nextBoardId];
    setBoardId(nextBoardId);
    const defaultToggles = {};
    for (const t of nextBoard.toggles) defaultToggles[t.id] = t.defaultValue;
    setToggles(defaultToggles);
    const safePin = nextBoard.pins.find((p) => p.status === 'safe')?.id || nextBoard.pins[0].id;
    setWires([
      {
        id: makeWireId(),
        label: 'Sensor Signal',
        pinId: safePin,
        role: 'input',
        voltage: String(nextBoard.logicVoltage),
        currentMa: 1,
      },
    ]);
  }

  function applyPreset(preset) {
    setBoardId(preset.boardId);
    setToggles({ ...preset.toggles });
    setWires(preset.wires.map((w) => ({ ...w, id: makeWireId() })));
  }

  function addWire() {
    const usedPins = new Set(wires.map((w) => w.pinId));
    const freePin =
      board.pins.find((p) => p.status === 'safe' && !usedPins.has(p.id))?.id ||
      board.pins[0].id;
    setWires((prev) => [
      ...prev,
      {
        id: makeWireId(),
        label: `Signal ${prev.length + 1}`,
        pinId: freePin,
        role: 'output',
        voltage: String(board.logicVoltage),
        currentMa: 5,
      },
    ]);
  }

  function updateWire(id, patch) {
    setWires((prev) => prev.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  }

  function removeWire(id) {
    setWires((prev) => prev.filter((w) => w.id !== id));
  }

  const budgetPct = Math.min(100, Math.round((analysis.totalMa / board.totalBudgetMa) * 100));

  return (
    <div className="space-y-4">
      {/* Board Selector & Context Toggles */}
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {Object.values(BOARDS).map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => switchBoard(b.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                  boardId === b.id
                    ? 'bg-gradient-to-r from-violet-500/15 to-cyan-500/15 text-[#182B49] border-violet-400 dark:text-white dark:border-violet-400/60 shadow-xs'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800'
                }`}
              >
                {b.shortName}
                <span className="ml-1.5 text-[10px] font-mono opacity-75">{b.logicVoltage} V</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {board.toggles.map((t) => {
              const on = !!toggles[t.id];
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setToggles((prev) => ({ ...prev, [t.id]: !prev[t.id] }))}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition ${
                    on
                      ? 'bg-cyan-50 text-cyan-800 border-cyan-300 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/40'
                      : 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-950 dark:text-slate-500 dark:border-slate-800'
                  }`}
                >
                  {on ? 'ON' : 'OFF'} · {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
            Test a Lab Bug:
          </span>
          {PRESET_CIRCUITS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-violet-50/70 hover:bg-violet-100 text-violet-800 border border-violet-200 dark:bg-violet-500/12 dark:text-violet-300 dark:border-violet-500/35 transition"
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
            Critical Hazards
          </div>
          <div className="text-2xl font-extrabold text-red-700 dark:text-red-300 tabular-nums mt-0.5">
            {analysis.criticalCount}
          </div>
        </div>

        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-amber-200/80 dark:border-amber-500/30 p-3.5 shadow-sm">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Warnings
          </div>
          <div className="text-2xl font-extrabold text-amber-700 dark:text-amber-300 tabular-nums mt-0.5">
            {analysis.warningCount}
          </div>
        </div>

        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-emerald-200/80 dark:border-emerald-500/30 p-3.5 shadow-sm">
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Clean Wires
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums mt-0.5">
            {analysis.okCount} / {wires.length}
          </div>
        </div>

        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-3.5 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Zap className="w-3 h-3 text-cyan-500" />
              GPIO Load
            </span>
            <span className="tabular-nums font-mono">
              {analysis.totalMa} / {board.totalBudgetMa} mA
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                budgetPct > 100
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

      {/* Main Layout: Wiring Table + Diagnostics */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Wiring Table */}
        <div className="xl:col-span-7 rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-950/40">
            <span className="text-xs font-bold text-[#182B49] dark:text-white">
              Connections on {board.name}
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
              {wires.map((w) => (
                <div key={w.id} className="p-3.5 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={w.label}
                      onChange={(e) => updateWire(w.id, { label: e.target.value })}
                      placeholder="Component / signal name"
                      className="flex-1 text-xs font-bold rounded-lg px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-[#182B49] dark:text-white focus:outline-none focus:border-cyan-500"
                    />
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
                      <span className="text-[10px] font-semibold uppercase text-slate-400">Pin</span>
                      <select
                        value={w.pinId}
                        onChange={(e) => updateWire(w.id, { pinId: e.target.value })}
                        className="w-full font-mono text-xs font-semibold rounded-lg px-2 py-1.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-cyan-200"
                      >
                        {board.pins.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-0.5">
                      <span className="text-[10px] font-semibold uppercase text-slate-400">Role</span>
                      <select
                        value={w.role}
                        onChange={(e) => updateWire(w.id, { role: e.target.value })}
                        className="w-full text-xs rounded-lg px-2 py-1.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-slate-200"
                      >
                        {ROLES.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-0.5">
                      <span className="text-[10px] font-semibold uppercase text-slate-400">Signal V</span>
                      <select
                        value={w.voltage}
                        onChange={(e) => updateWire(w.id, { voltage: e.target.value })}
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
                      <span className="text-[10px] font-semibold uppercase text-slate-400">Load (mA)</span>
                      <input
                        type="number"
                        min="0"
                        max="1000"
                        step="1"
                        value={w.currentMa}
                        onChange={(e) => updateWire(w.id, { currentMa: Number(e.target.value) })}
                        className="w-full font-mono text-xs rounded-lg px-2.5 py-1.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-slate-200"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Diagnostics Feed */}
        <div className="xl:col-span-5 space-y-3">
          <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#182B49] dark:text-white">
              Pre-Power Safety Report
            </h2>

            {analysis.issues.length === 0 ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-500/12 dark:border-emerald-500/35 p-4 flex items-start gap-2.5 text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <div className="font-bold">All checks passed</div>
                  <p className="opacity-90">
                    No voltage mismatches, pin collisions, or current overloads detected for {board.shortName}. Always double-check GND continuity before powering on.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                {analysis.issues.map((issue) => {
                  const isCrit = issue.severity === 'critical';
                  const isWarn = issue.severity === 'warning';
                  const Icon = isCrit ? ShieldAlert : isWarn ? AlertTriangle : Info;
                  const style = isCrit
                    ? 'bg-red-50 border-red-200 text-red-900 dark:bg-red-500/12 dark:border-red-500/35 dark:text-red-200'
                    : isWarn
                    ? 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-500/12 dark:border-amber-500/35 dark:text-amber-200'
                    : 'bg-sky-50 border-sky-200 text-sky-900 dark:bg-sky-500/12 dark:border-sky-500/35 dark:text-sky-200';

                  return (
                    <div key={issue.id} className={`rounded-xl border p-3 text-xs space-y-1 ${style}`}>
                      <div className="flex items-start gap-2">
                        <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="font-extrabold">{issue.title}</span>
                            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10">
                              {issue.pinId}
                            </span>
                          </div>
                          <div className="text-[11px] opacity-85 font-semibold">
                            Wire: {issue.wireLabel}
                          </div>
                          <p className="text-[11px] leading-relaxed opacity-90">
                            {issue.detail}
                          </p>
                          {issue.fix && (
                            <p className="text-[11px] leading-relaxed font-semibold pt-0.5">
                              Fix: {issue.fix}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}