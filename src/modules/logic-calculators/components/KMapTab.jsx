import { useState, useMemo } from 'react';
import { Copy, Check, RotateCcw, Sparkles } from 'lucide-react';
import {
  getKMapLayout,
  solveQuineMcCluskey,
  KMAP_GROUP_COLORS,
} from '../utils';

function makeInitialCells(numVars) {
  const arr = Array(1 << numVars).fill(0);
  if (numVars === 4) {
    // Default sample with wrap-around corner + don't-care
    for (const i of [0, 2, 5, 7, 8, 10]) arr[i] = 1;
    arr[13] = 2;
    arr[15] = 2;
  } else if (numVars === 3) {
    for (const i of [0, 2, 5, 7]) arr[i] = 1;
  } else {
    for (const i of [1, 2, 3]) arr[i] = 1;
  }
  return arr;
}

export default function KMapTab() {
  const [numVars, setNumVars] = useState(4);
  const [cells, setCells] = useState(() => makeInitialCells(4));
  const [form, setForm] = useState('sop');
  const [hoveredGroupId, setHoveredGroupId] = useState(null);
  const [copied, setCopied] = useState(false);

  const layout = useMemo(() => getKMapLayout(numVars), [numVars]);

  const { minterms, maxterms, dontCares } = useMemo(() => {
    const ones = [];
    const zeros = [];
    const dcs = [];
    cells.forEach((v, idx) => {
      if (v === 1) ones.push(idx);
      else if (v === 2) dcs.push(idx);
      else zeros.push(idx);
    });
    return { minterms: ones, maxterms: zeros, dontCares: dcs };
  }, [cells]);

  const solution = useMemo(
    () =>
      solveQuineMcCluskey(
        layout.vars,
        form === 'sop' ? minterms : maxterms,
        dontCares,
        form
      ),
    [layout.vars, form, minterms, maxterms, dontCares]
  );

  // Map cell index -> list of group indices covering it
  const cellGroupMap = useMemo(() => {
    const map = {};
    solution.groups.forEach((g, idx) => {
      for (const c of g.cells) {
        if (!map[c]) map[c] = [];
        map[c].push({ id: g.id, color: KMAP_GROUP_COLORS[idx % KMAP_GROUP_COLORS.length] });
      }
    });
    return map;
  }, [solution.groups]);

  function handleVarSwitch(next) {
    setNumVars(next);
    setCells(makeInitialCells(next));
    setHoveredGroupId(null);
  }

  function cycleCell(idx) {
    setCells((prev) => {
      const next = [...prev];
      next[idx] = (next[idx] + 1) % 3;
      return next;
    });
  }

  function fillAll(val) {
    setCells(Array(1 << numVars).fill(val));
    setHoveredGroupId(null);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(`F(${layout.vars.join(',')}) = ${solution.expression}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard restrictions
    }
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
            <span className="px-2 text-[11px] font-semibold text-slate-500">Vars</span>
            {[2, 3, 4].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => handleVarSwitch(n)}
                className={`px-2.5 py-1 rounded-lg font-bold transition ${
                  numVars === n
                    ? 'bg-white text-cyan-700 shadow-2xs dark:bg-cyan-500/20 dark:text-cyan-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {n}-Var
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
            {[
              { id: 'sop', label: 'SOP (Group 1s)' },
              { id: 'pos', label: 'POS (Group 0s)' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setForm(opt.id);
                  setHoveredGroupId(null);
                }}
                className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                  form === opt.id
                    ? 'bg-white text-emerald-700 shadow-2xs dark:bg-emerald-500/20 dark:text-emerald-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => fillAll(0)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 transition"
          >
            All 0
          </button>
          <button
            type="button"
            onClick={() => fillAll(1)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/35 transition"
          >
            All 1
          </button>
          <button
            type="button"
            onClick={() => handleVarSwitch(numVars)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white text-slate-600 border border-slate-200 hover:text-cyan-700 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-700 transition"
          >
            <RotateCcw className="w-3 h-3" />
            Sample
          </button>
        </div>
      </div>

      {/* Main Split: Grid + Result */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Interactive K-Map Grid */}
        <div className="xl:col-span-7 rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Tap any cell to cycle: <strong>0</strong> → <strong>1</strong> → <strong>X</strong> (Don&apos;t Care)
            </span>
            <span className="font-mono font-semibold text-[#182B49] dark:text-slate-200">
              {layout.rowLabel} \ {layout.colLabel}
            </span>
          </div>

          <div className="overflow-x-auto pb-1">
            <table className="w-full min-w-[280px] border-separate border-spacing-2">
              <thead>
                <tr>
                  <th className="w-16 text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 text-right pr-2">
                    {layout.rowLabel}\{layout.colLabel}
                  </th>
                  {layout.colLabels.map((lbl) => (
                    <th
                      key={lbl}
                      className="text-xs font-mono font-extrabold text-[#182B49] dark:text-cyan-300 pb-1"
                    >
                      {lbl}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {layout.rowCodes.map((rCode, rIdx) => (
                  <tr key={rCode}>
                    <th className="text-xs font-mono font-extrabold text-[#182B49] dark:text-cyan-300 text-right pr-2">
                      {layout.rowLabels[rIdx]}
                    </th>
                    {layout.colCodes.map((cCode) => {
                      const mIdx = (rCode << layout.colShift) | cCode;
                      const val = cells[mIdx];
                      const groupsHere = cellGroupMap[mIdx] || [];
                      const isHovered =
                        hoveredGroupId && groupsHere.some((g) => g.id === hoveredGroupId);
                      const hoveredColor = isHovered
                        ? groupsHere.find((g) => g.id === hoveredGroupId)?.color
                        : null;
                      const isDimmed = hoveredGroupId && !isHovered;

                      return (
                        <td key={cCode} className="p-0">
                          <button
                            type="button"
                            onClick={() => cycleCell(mIdx)}
                            className={`relative w-full h-16 sm:h-20 rounded-xl border-2 flex flex-col items-center justify-center transition active:scale-95 ${
                              isHovered && hoveredColor
                                ? `${hoveredColor.fill} ring-2 ${hoveredColor.ring} border-transparent`
                                : val === 1
                                ? 'bg-emerald-50/90 border-emerald-300 text-emerald-800 dark:bg-emerald-500/15 dark:border-emerald-500/45 dark:text-emerald-200'
                                : val === 2
                                ? 'bg-amber-50/90 border-amber-300 text-amber-800 dark:bg-amber-500/15 dark:border-amber-500/45 dark:text-amber-200'
                                : 'bg-slate-50 border-slate-200 text-slate-400 hover:border-slate-300 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-500 dark:hover:border-slate-700'
                            } ${isDimmed ? 'opacity-40' : 'opacity-100'}`}
                          >
                            <span className="absolute top-1 left-1.5 text-[9px] font-mono text-slate-400">
                              m{mIdx}
                            </span>
                            <span className="font-mono text-xl font-extrabold leading-none">
                              {val === 2 ? 'X' : val}
                            </span>
                            {groupsHere.length > 0 && (
                              <span className="absolute bottom-1.5 flex items-center gap-1">
                                {groupsHere.slice(0, 4).map((g) => (
                                  <span
                                    key={g.id}
                                    className={`w-1.5 h-1.5 rounded-full ${g.color.dot}`}
                                  />
                                ))}
                              </span>
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Simplified Output & Prime Implicant Groups */}
        <div className="xl:col-span-5 space-y-4">
          <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                <Sparkles className="w-3.5 h-3.5" />
                Minimal {form.toUpperCase()}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-cyan-600 dark:text-slate-400 dark:hover:text-cyan-300"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 font-mono text-lg font-extrabold text-[#182B49] dark:text-white break-words">
              F = {solution.expression}
            </div>

            <div className="space-y-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
              <div>Σm({minterms.join(', ') || '∅'})</div>
              {dontCares.length > 0 && <div>+ d({dontCares.join(', ')})</div>}
            </div>
          </div>

          <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm space-y-2.5">
            <div className="text-xs font-bold text-[#182B49] dark:text-white">
              Prime Implicant Groups ({solution.groups.length})
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Hover any group to highlight its cells (including wrap-arounds) on the K-Map.
            </p>

            {solution.groups.length === 0 ? (
              <div className="text-xs text-slate-400 py-3">
                Constant {form === 'sop' ? '0' : '1'} — no groups needed.
              </div>
            ) : (
              <div className="space-y-2">
                {solution.groups.map((g, idx) => {
                  const color = KMAP_GROUP_COLORS[idx % KMAP_GROUP_COLORS.length];
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onMouseEnter={() => setHoveredGroupId(g.id)}
                      onMouseLeave={() => setHoveredGroupId(null)}
                      onFocus={() => setHoveredGroupId(g.id)}
                      onBlur={() => setHoveredGroupId(null)}
                      className={`w-full text-left rounded-xl border px-3 py-2 flex items-center justify-between gap-2 transition ${color.pill} ${
                        hoveredGroupId === g.id ? 'scale-[1.01] shadow-xs' : ''
                      }`}
                    >
                      <span className="flex items-center gap-2 font-mono font-extrabold text-sm">
                        <span className={`w-2.5 h-2.5 rounded-full ${color.dot}`} />
                        {g.term}
                      </span>
                      <span className="text-[10px] font-mono opacity-85 text-right">
                        {g.cells.map((c) => `m${c}`).join(', ')}
                      </span>
                    </button>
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