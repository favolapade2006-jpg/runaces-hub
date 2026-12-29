import { useState, useMemo } from 'react';
import { Copy, Check, AlertCircle, Sparkles } from 'lucide-react';
import { generateTruthTable } from '../utils';

const PRESETS = [
  { label: 'Full Adder Sum', expr: 'A ^ B ^ C' },
  { label: 'Full Adder Carry', expr: "AB + C(A ^ B)" },
  { label: '2:1 Mux', expr: "S'A + SB" },
  { label: 'SOP Sample', expr: "A'B + BC + AC'" },
  { label: 'De Morgan', expr: "(A + B)'" },
];

export default function TruthTableTab() {
  const [expr, setExpr] = useState("AB + C(A ^ B)");
  const [copiedKey, setCopiedKey] = useState('');

  const result = useMemo(() => generateTruthTable(expr), [expr]);

  async function copyText(key, value) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? '' : prev)), 1800);
    } catch {
      // Ignore clipboard restrictions
    }
  }

  return (
    <div className="space-y-4">
      {/* Expression Input Card */}
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#182B49] dark:text-white">
              Boolean Expression Parser
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Supports up to 5 variables · <code>&apos;</code>, <code>!</code>, <code>~</code>, <code>AB</code>, <code>&amp;</code>, <code>+</code>, <code>|</code>, <code>^</code>, <code>AND/NAND/OR/NOR/XOR/XNOR</code>
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/30 self-start">
            <Sparkles className="w-3 h-3" />
            Live Evaluation
          </span>
        </div>

        <input
          type="text"
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          placeholder="e.g. A'B + BC + (A ^ C)"
          aria-label="Boolean expression"
          className="w-full font-mono text-base font-bold rounded-xl px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-[#182B49] dark:text-cyan-200 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
        />

        {/* Quick Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1">
            Presets:
          </span>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setExpr(p.expr)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-cyan-50 text-slate-700 hover:text-cyan-700 border border-slate-200 hover:border-cyan-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-cyan-500/15 dark:hover:text-cyan-300 dark:hover:border-cyan-500/40 transition"
            >
              {p.label}
            </button>
          ))}
        </div>

        {result.error && (
          <div className="rounded-xl bg-red-50 border border-red-200 dark:bg-red-500/10 dark:border-red-500/35 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{result.error}</span>
          </div>
        )}
      </div>

      {/* Results */}
      {!result.error && (
        <>
          {/* Canonical & Minimized Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Minimized SOP
                </span>
                <button
                  type="button"
                  onClick={() => copyText('sop', result.simplifiedSop)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-300"
                >
                  {copiedKey === 'sop' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 'sop' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="font-mono text-base font-extrabold text-[#182B49] dark:text-white break-words">
                F = {result.simplifiedSop}
              </div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Σm({result.minterms.join(', ') || '∅'})
              </div>
            </div>

            <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-400">
                  Minimized POS
                </span>
                <button
                  type="button"
                  onClick={() => copyText('pos', result.simplifiedPos)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-300"
                >
                  {copiedKey === 'pos' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 'pos' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="font-mono text-base font-extrabold text-[#182B49] dark:text-white break-words">
                F = {result.simplifiedPos}
              </div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                ΠM({result.maxterms.join(', ') || '∅'})
              </div>
            </div>
          </div>

          {/* Truth Table */}
          <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-950/40">
              <span className="text-xs font-bold text-[#182B49] dark:text-white">
                Truth Table ({result.rows.length} rows)
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {result.minterms.length} HIGH · {result.maxterms.length} LOW
              </span>
            </div>

            <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
              <table className="w-full text-sm text-center font-mono">
                <thead className="sticky top-0 bg-slate-100 dark:bg-slate-950 text-[11px] uppercase tracking-wider text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-3 py-2.5 text-slate-400">m</th>
                    {result.vars.map((v) => (
                      <th key={v} className="px-3 py-2.5 font-extrabold text-[#182B49] dark:text-white">
                        {v}
                      </th>
                    ))}
                    <th className="px-4 py-2.5 font-extrabold text-cyan-700 dark:text-cyan-400 border-l border-slate-200 dark:border-slate-800">
                      F
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {result.rows.map((row) => (
                    <tr
                      key={row.index}
                      className={
                        row.output === 1
                          ? 'bg-emerald-50/50 dark:bg-emerald-500/8'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/35'
                      }
                    >
                      <td className="px-3 py-2 text-xs text-slate-400 tabular-nums">
                        {row.index}
                      </td>
                      {row.bits.map((bit, i) => (
                        <td
                          key={result.vars[i]}
                          className={`px-3 py-2 text-xs font-semibold ${
                            bit === 1
                              ? 'text-[#182B49] dark:text-slate-100'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {bit}
                        </td>
                      ))}
                      <td className="px-4 py-2 border-l border-slate-100 dark:border-slate-800/80">
                        <span
                          className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs font-extrabold ${
                            row.output === 1
                              ? 'bg-emerald-500 text-white dark:bg-emerald-400 dark:text-slate-950 shadow-2xs'
                              : 'bg-slate-200/80 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {row.output}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}