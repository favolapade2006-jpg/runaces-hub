import { useState, useMemo, useEffect } from 'react';
import { Search, Star, AlertTriangle, Info, Table } from 'lucide-react';
import { IC_CATALOG, IC_CATEGORIES, PIN_TYPE_STYLES } from '../data';
import IcDiagramSvg from './IcDiagramSvg';

const FAV_KEY = 'compeng_ic_favs_v1';

function loadFavs() {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function useIsDarkMode() {
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );

  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => {
      setIsDark(root.classList.contains('dark'));
    });
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return isDark;
}

export default function ExplorerTab() {
  const isDark = useIsDarkMode();
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [favs, setFavs] = useState(loadFavs);
  const [selectedId, setSelectedId] = useState('74ls76');
  const [selectedPinNum, setSelectedPinNum] = useState(5);

  useEffect(() => {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(favs));
    } catch {
      // Ignore storage quota errors
    }
  }, [favs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return IC_CATALOG.filter((ic) => {
      if (onlyFavs && !favs.includes(ic.id)) return false;
      if (category !== 'all' && ic.category !== category) return false;
      if (!q) return true;
      return (
        ic.partNumber.toLowerCase().includes(q) ||
        ic.title.toLowerCase().includes(q) ||
        ic.keywords.toLowerCase().includes(q) ||
        ic.packageName.toLowerCase().includes(q)
      );
    });
  }, [category, query, onlyFavs, favs]);

  const activeIc =
    IC_CATALOG.find((ic) => ic.id === selectedId) || filtered[0] || IC_CATALOG[0];

  const activePin =
    activeIc.pins.find((p) => p.num === selectedPinNum) || activeIc.pins[0];

  function handleSelectIc(ic) {
    setSelectedId(ic.id);
    setSelectedPinNum(ic.pins[0].num);
  }

  function toggleFav(id) {
    setFavs((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const activePinStyle = PIN_TYPE_STYLES[activePin.type] || PIN_TYPE_STYLES.nc;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      {/* Left Sidebar: Search & IC Picker */}
      <div className="xl:col-span-4 rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm flex flex-col gap-3">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 74LS47, 555, LM317, NAND..."
            className="w-full text-xs rounded-xl pl-8 pr-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-[#182B49] dark:text-white focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {IC_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                category === c.id
                  ? 'bg-[#182B49] text-white border-[#182B49] dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40'
                  : 'bg-white text-slate-600 border-slate-200 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800'
              }`}
            >
              {c.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setOnlyFavs((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
              onlyFavs
                ? 'bg-amber-100 text-amber-900 border-amber-400 dark:bg-amber-500/25 dark:text-amber-200 dark:border-amber-500/50'
                : 'bg-white text-slate-600 border-slate-200 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800'
            }`}
          >
            <Star className={`w-3 h-3 ${onlyFavs ? 'fill-current' : ''}`} />
            Pinned ({favs.length})
          </button>
        </div>

        <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <div className="text-xs text-slate-400 py-6 text-center">
              No matching ICs. Clear search or category filter.
            </div>
          ) : (
            filtered.map((ic) => {
              const selected = ic.id === activeIc.id;
              const isFav = favs.includes(ic.id);
              return (
                <div
                  key={ic.id}
                  className={`rounded-xl border px-3 py-2.5 flex items-start justify-between gap-2 transition cursor-pointer ${
                    selected
                      ? 'bg-amber-50/90 border-amber-400 dark:bg-amber-500/15 dark:border-amber-400/60'
                      : 'bg-slate-50/70 border-slate-200 hover:border-slate-300 dark:bg-slate-950/60 dark:border-slate-800 dark:hover:border-slate-700'
                  }`}
                  onClick={() => handleSelectIc(ic)}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs font-extrabold text-[#182B49] dark:text-white">
                        {ic.partNumber}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200/70 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {ic.packageName}
                      </span>
                      {ic.nonStandardPower && (
                        <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-red-100 text-red-700 dark:bg-red-500/25 dark:text-red-300">
                          Trap
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate mt-0.5">
                      {ic.title}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFav(ic.id);
                    }}
                    aria-label={isFav ? `Unpin ${ic.partNumber}` : `Pin ${ic.partNumber}`}
                    className={`p-1 rounded-lg transition shrink-0 ${
                      isFav
                        ? 'text-amber-500'
                        : 'text-slate-300 hover:text-amber-500 dark:text-slate-600'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Main Area: Interactive Pinout Diagram & Details */}
      <div className="xl:col-span-8 space-y-4">
        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-mono text-xl font-extrabold text-[#182B49] dark:text-white">
                  {activeIc.partNumber}
                </h2>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                  {activeIc.packageName}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
                {activeIc.title}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {activeIc.summary}
              </p>
            </div>
            <div className="text-[11px] font-mono font-bold px-3 py-1.5 rounded-xl bg-cyan-50 text-cyan-800 border border-cyan-200 dark:bg-cyan-500/12 dark:text-cyan-300 dark:border-cyan-500/35 self-start shrink-0">
              {activeIc.supply}
            </div>
          </div>

          {activeIc.gotcha && (
            <div className="rounded-xl bg-red-50 border border-red-200 dark:bg-red-500/12 dark:border-red-500/35 px-3.5 py-2.5 text-xs text-red-800 dark:text-red-200 flex items-start gap-2 font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{activeIc.gotcha}</span>
            </div>
          )}

          {/* Diagram + Pin Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start pt-1">
            <div className="lg:col-span-7 rounded-2xl bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3 sm:p-4 overflow-x-auto">
              <IcDiagramSvg
                ic={activeIc}
                selectedPin={activePin.num}
                onSelectPin={setSelectedPinNum}
                isDark={isDark}
              />
            </div>

            <div className="lg:col-span-5 space-y-3">
              {/* Selected Pin Card */}
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Selected Pin
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${activePinStyle.badge}`}>
                    {activePinStyle.label}
                  </span>
                </div>
                <div className="font-mono text-lg font-extrabold text-[#182B49] dark:text-white">
                  Pin {activePin.num} — {activePin.name}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activePin.desc}
                </p>
                <p className="text-[10px] text-slate-400 pt-1">
                  Tap any pin on the chip diagram to inspect its exact role.
                </p>
              </div>

              {/* Lab Notes */}
              <div className="rounded-2xl bg-sky-50/70 dark:bg-sky-500/8 border border-sky-200 dark:border-sky-500/30 p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-sky-800 dark:text-sky-300">
                  <Info className="w-3.5 h-3.5" />
                  <span>Bench Wiring Tips</span>
                </div>
                <ul className="text-[11px] text-sky-900/90 dark:text-sky-200/90 space-y-1 list-disc list-inside leading-relaxed">
                  {activeIc.notes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              </div>

              {/* Compact Truth Table if available */}
              {activeIc.truthTable && (
                <div className="rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center gap-1.5 text-[11px] font-bold text-[#182B49] dark:text-slate-200">
                    <Table className="w-3.5 h-3.5 text-amber-500" />
                    <span>Function Table</span>
                  </div>
                  <table className="w-full text-[11px] font-mono text-center">
                    <thead className="bg-slate-100/70 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400">
                      <tr>
                        {activeIc.truthTable.headers.map((h) => (
                          <th key={h} className="px-2 py-1.5 font-bold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-[#182B49] dark:text-slate-200">
                      {activeIc.truthTable.rows.map((row, idx) => (
                        <tr key={idx}>
                          {row.map((val, cIdx) => (
                            <td key={cIdx} className="px-2 py-1">
                              {val}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Color Legend */}
          <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400">
            {Object.entries(PIN_TYPE_STYLES).map(([k, v]) => (
              <span key={k} className="inline-flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-xs ${v.dot}`} />
                {v.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}