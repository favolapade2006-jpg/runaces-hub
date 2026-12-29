import { useState, useMemo } from 'react';
import { Search, Terminal, AlertTriangle, Copy, Check } from 'lucide-react';
import { TOOLS, ERRORS } from './data';

export default function ErrorDecoder() {
  const [tool, setTool] = useState('All');
  const [query, setQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ERRORS.filter((e) => {
      if (tool !== 'All' && e.tool !== tool) return false;
      if (!q) return true;
      return (
        e.tool.toLowerCase().includes(q) ||
        e.code.toLowerCase().includes(q) ||
        e.cause.toLowerCase().includes(q) ||
        e.fix.toLowerCase().includes(q)
      );
    });
  }, [tool, query]);

  async function copyFix(key, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? '' : prev)), 1500);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  }

  return (
    <section className="space-y-4">
      <header className="space-y-1">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-rose-600 dark:text-rose-400" />
          <h1 className="text-lg font-extrabold text-[#182B49] dark:text-white">
            Error Decoder
          </h1>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Plain-English fixes for {ERRORS.length} common GCC, Proteus, KiCad ERC, Vivado, and MCU errors.
        </p>
      </header>

      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {TOOLS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTool(t)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                  tool === t
                    ? 'bg-[#182B49] text-white border-[#182B49] dark:bg-rose-500 dark:text-slate-950 dark:border-rose-400'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-800'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search PWR_FLAG, latch, Gmin..."
              className="w-full text-xs rounded-xl pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-[#182B49] dark:text-white focus:outline-none focus:border-rose-500"
            />
          </div>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
          <AlertTriangle className="w-5 h-5 text-amber-500 mx-auto" />
          <div>No matching errors found. Try a shorter keyword or switch to &ldquo;All&rdquo;.</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {rows.map((item) => {
            const key = `${item.tool}-${item.code}`;
            const isCopied = copiedKey === key;
            return (
              <article
                key={key}
                className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-2 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <code className="text-xs font-mono font-bold text-rose-700 dark:text-rose-300 break-words">
                      {item.code}
                    </code>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 shrink-0">
                      {item.tool}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    <strong className="text-[#182B49] dark:text-slate-200">Why:</strong> {item.cause}
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    <strong className="text-emerald-700 dark:text-emerald-400">Fix:</strong> {item.fix}
                  </p>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => copyFix(key, `${item.code}\nFix: ${item.fix}`)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy Fix</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}