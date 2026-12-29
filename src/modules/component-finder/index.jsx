import { useState, useMemo } from 'react';
import { Search, Tag, Repeat, AlertCircle } from 'lucide-react';
import { PART_CATEGORIES, PARTS_CATALOG } from './data';

export default function ComponentFinder() {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PARTS_CATALOG.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.note.toLowerCase().includes(q) ||
        p.equivalents.some((eq) => eq.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  return (
    <section className="space-y-4">
      <header className="space-y-1">
        <div className="flex items-center gap-2">
          <Tag className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          <h1 className="text-lg font-extrabold text-[#182B49] dark:text-white">
            Local Component Price &amp; Equivalent Finder
          </h1>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Approximate market prices and drop-in/functional replacements for common lab parts. Prices vary by vendor and batch.
        </p>
      </header>

      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {PART_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                  category === cat
                    ? 'bg-[#182B49] text-white border-[#182B49] dark:bg-amber-400 dark:text-slate-950 dark:border-amber-300'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search LM7805, ESP32, MOSFET..."
              className="w-full text-xs rounded-xl pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-[#182B49] dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
          <AlertCircle className="w-5 h-5 text-amber-500 mx-auto" />
          <div>No parts match your search. Try another name or switch to &ldquo;All&rdquo;.</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {rows.map((part) => (
            <article
              key={part.id}
              className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-extrabold text-[#182B49] dark:text-white">
                    {part.name}
                  </h2>
                  <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    {part.category}
                  </span>
                </div>
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/35 shrink-0">
                  {part.priceRange}
                </span>
              </div>

              <div className="space-y-1">
                <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                  <Repeat className="w-3 h-3" />
                  <span>{part.dropIn ? 'Drop-in / Close Equivalents:' : 'Functional Alternatives:'}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {part.equivalents.map((eq) => (
                    <span
                      key={eq}
                      className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-800"
                    >
                      {eq}
                    </span>
                  ))}
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400">
                {part.note}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}