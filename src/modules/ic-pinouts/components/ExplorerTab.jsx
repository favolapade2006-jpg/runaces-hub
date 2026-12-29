import { useState, useMemo } from 'react';
import {
  Search,
  AlertTriangle,
  Info,
  Cpu,
  Zap,
  TableProperties,
} from 'lucide-react';
import IcDiagramSvg from './IcDiagramSvg';
import { MCU_FAMILIES } from '../mcuData';

function getAllPins(ic) {
  if (ic.package === 'HEADER_BANK' && ic.banks) {
    return ic.banks.flatMap((bank) =>
      bank.pins.map((p) => ({ ...p, bankLabel: bank.label }))
    );
  }
  if (ic.package === 'BOARD') {
    return [
      ...(ic.leftPins || []).map((p) => ({ ...p, bankLabel: 'Left Header' })),
      ...(ic.rightPins || []).map((p) => ({ ...p, bankLabel: 'Right Header' })),
    ];
  }
  return (ic.pins || []).map((p) => ({ ...p, bankLabel: ic.package }));
}

function matchesFilters(ic, category, family, rawQuery) {
  if (category !== 'All' && ic.category !== category) return false;
  if (
    category === 'Microcontrollers' &&
    family !== 'All' &&
    ic.family !== family
  ) {
    return false;
  }

  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  const keywords = Array.isArray(ic.keywords)
    ? ic.keywords.join(' ')
    : ic.keywords || '';

  return (
    (ic.name || '').toLowerCase().includes(q) ||
    (ic.subtitle || '').toLowerCase().includes(q) ||
    (ic.family || '').toLowerCase().includes(q) ||
    (ic.summary || '').toLowerCase().includes(q) ||
    keywords.toLowerCase().includes(q)
  );
}

export default function ExplorerTab({ catalog }) {
  const categories = useMemo(() => {
    const set = new Set(catalog.map((c) => c.category));
    return ['All', ...Array.from(set)];
  }, [catalog]);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Microcontrollers');
  const [selectedFamily, setSelectedFamily] = useState('All');
  const [selectedId, setSelectedId] = useState(
    () =>
      catalog.find((c) => c.id === 'stm32h753zi')?.id ||
      catalog[0]?.id
  );
  const [selectedPin, setSelectedPin] = useState(null);
  const [pinFilter, setPinFilter] = useState('');

  const filteredCatalog = useMemo(
    () =>
      catalog.filter((ic) =>
        matchesFilters(ic, selectedCategory, selectedFamily, query)
      ),
    [catalog, query, selectedCategory, selectedFamily]
  );

  const activeIc =
    filteredCatalog.find((c) => c.id === selectedId) ||
    filteredCatalog[0] ||
    catalog.find((c) => c.id === selectedId) ||
    catalog[0];

  const allPins = useMemo(
    () => (activeIc ? getAllPins(activeIc) : []),
    [activeIc]
  );

  const filteredPins = useMemo(() => {
    const q = pinFilter.trim().toLowerCase();
    if (!q) return allPins;
    return allPins.filter(
      (p) =>
        String(p.pin).toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        (p.role || '').toLowerCase().includes(q) ||
        (p.bankLabel || '').toLowerCase().includes(q)
    );
  }, [allPins, pinFilter]);

  const handleSelectIc = (id) => {
    setSelectedId(id);
    setSelectedPin(null);
    setPinFilter('');
  };

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setSelectedFamily('All');
    const firstMatch = catalog.find((ic) =>
      matchesFilters(ic, cat, 'All', query)
    );
    if (firstMatch && firstMatch.id !== selectedId) {
      setSelectedId(firstMatch.id);
      setSelectedPin(null);
      setPinFilter('');
    }
  };

  const handleFamilyChange = (fam) => {
    setSelectedFamily(fam);
    const firstMatch = catalog.find((ic) =>
      matchesFilters(ic, selectedCategory, fam, query)
    );
    if (firstMatch && firstMatch.id !== selectedId) {
      setSelectedId(firstMatch.id);
      setSelectedPin(null);
      setPinFilter('');
    }
  };

  if (!activeIc) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-5">
      {/* Left Sidebar: Search, Category, MCU Family, Part List */}
      <aside className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-4 flex flex-col gap-3 h-fit">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search STM32, ESP32, 7400, 555..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#182B49] dark:focus:ring-sky-400"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold transition border ${
                selectedCategory === cat
                  ? 'bg-[#182B49] text-white border-[#182B49] dark:bg-sky-500 dark:text-slate-950 dark:border-sky-400'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* MCU Family Sub-Filter */}
        {selectedCategory === 'Microcontrollers' && (
          <div className="pt-1 border-t border-slate-200 dark:border-slate-700">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              MCU Family
            </div>
            <div className="flex flex-wrap gap-1.5">
              {MCU_FAMILIES.map((fam) => (
                <button
                  key={fam}
                  type="button"
                  onClick={() => handleFamilyChange(fam)}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border transition ${
                    selectedFamily === fam
                      ? 'bg-sky-100 text-[#182B49] border-sky-400 dark:bg-sky-900/70 dark:text-sky-200 dark:border-sky-500'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                  }`}
                >
                  {fam}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Scrollable Part List */}
        <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Showing {filteredCatalog.length} part{filteredCatalog.length === 1 ? '' : 's'}
        </div>
        <div className="max-h-[460px] overflow-y-auto flex flex-col gap-1.5 pr-1">
          {filteredCatalog.map((ic) => {
            const active = ic.id === activeIc.id;
            return (
              <button
                key={ic.id}
                type="button"
                onClick={() => handleSelectIc(ic.id)}
                className={`text-left p-2.5 rounded-lg border transition ${
                  active
                    ? 'bg-[#182B49] text-white border-[#182B49] dark:bg-sky-600 dark:text-white dark:border-sky-400'
                    : 'bg-slate-50 text-slate-900 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700'
                }`}
              >
                <div className="text-xs font-bold leading-snug">{ic.name}</div>
                <div
                  className={`text-[11px] mt-0.5 flex items-center justify-between gap-2 ${
                    active ? 'text-sky-200' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <span className="truncate">{ic.packageLabel || ic.package}</span>
                  {ic.family && (
                    <span className="shrink-0 font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10">
                      {ic.family}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
          {filteredCatalog.length === 0 && (
            <div className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
              No matching ICs or microcontrollers found.
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <section className="flex flex-col gap-4">
        {/* Header & Quick Specs Card */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold text-[#182B49] dark:text-white">
                  {activeIc.name}
                </h2>
                {activeIc.family && (
                  <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200 border border-sky-300 dark:border-sky-700">
                    {activeIc.family}
                  </span>
                )}
              </div>
              {activeIc.subtitle && (
                <p className="text-xs font-semibold text-sky-700 dark:text-sky-300 mt-1">
                  {activeIc.subtitle}
                </p>
              )}
              <p className="text-sm text-slate-700 dark:text-slate-300 mt-2 leading-relaxed">
                {activeIc.summary}
              </p>
            </div>
          </div>

          {/* Quick Specs Strip (for MCUs) */}
          {activeIc.specs && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {Object.entries({
                Core: activeIc.specs.core,
                Clock: activeIc.specs.clock,
                Flash: activeIc.specs.flash,
                RAM: activeIc.specs.ram,
                Logic: activeIc.specs.logic,
                '5 V Tol': activeIc.specs.tolerance,
              }).map(([label, val]) => (
                <div
                  key={label}
                  className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                >
                  <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {label}
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-[#182B49] dark:text-slate-100 leading-snug">
                    {val}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Warnings */}
          {activeIc.warnings?.length > 0 && (
            <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-200">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Hardware Traps & Voltage Warnings</span>
              </div>
              <ul className="list-disc pl-5 text-xs text-amber-950 dark:text-amber-100 space-y-1">
                {activeIc.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Interactive Diagram */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-5">
          <IcDiagramSvg
            key={activeIc.id}
            ic={activeIc}
            selectedPin={selectedPin}
            onSelectPin={setSelectedPin}
          />

          {/* Clicked Pin Inspector */}
          {selectedPin && (
            <div className="mt-4 p-3.5 rounded-lg bg-[#182B49] text-white dark:bg-sky-950/80 dark:border dark:border-sky-600 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Zap className="w-4 h-4 text-amber-300 shrink-0" />
                <span className="font-mono text-sm font-extrabold">
                  Pin {selectedPin.pin}: {selectedPin.name}
                </span>
              </div>
              <span className="text-xs text-sky-100">{selectedPin.role}</span>
            </div>
          )}

          {activeIc.usageTip && (
            <div className="mt-4 flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 bg-sky-50 dark:bg-slate-800/80 border border-sky-200 dark:border-slate-700 rounded-lg p-3">
              <Info className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
              <span>{activeIc.usageTip}</span>
            </div>
          )}
        </div>

        {/* Truth / Function Table */}
        {activeIc.truthTable?.headers?.length > 0 &&
          activeIc.truthTable?.rows?.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#182B49] dark:text-white">
                <TableProperties className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>Truth Table</span>
              </div>

              <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-lg max-w-xl">
                <table className="w-full text-center text-xs border-collapse">
                  <thead className="bg-[#182B49] text-white dark:bg-slate-800">
                    <tr>
                      {activeIc.truthTable.headers.map((header, idx) => (
                        <th
                          key={`${header}-${idx}`}
                          className={`py-2 px-4 font-mono font-semibold border-b border-slate-200 dark:border-slate-700 ${
                            idx === activeIc.truthTable.headers.length - 1
                              ? 'bg-sky-900 dark:bg-sky-950/80 text-sky-100'
                              : ''
                          }`}
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700 font-mono">
                    {activeIc.truthTable.rows.map((row, rowIdx) => (
                      <tr
                        key={rowIdx}
                        className="odd:bg-white even:bg-slate-50 dark:odd:bg-slate-900 dark:even:bg-slate-800/60"
                      >
                        {row.map((cell, cellIdx) => {
                          const isOutput = cellIdx === row.length - 1;
                          return (
                            <td
                              key={cellIdx}
                              className={`py-2 px-4 ${
                                isOutput
                                  ? 'font-extrabold text-[#182B49] dark:text-sky-300 bg-sky-50/70 dark:bg-sky-950/30'
                                  : 'font-semibold text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              {cell}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        {/* Searchable Full Pinout Table */}
        {allPins.length > 0 && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#182B49] dark:text-white">
                <Cpu className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>
                  Searchable Pin Table ({filteredPins.length}/{allPins.length})
                </span>
              </div>
              <input
                type="text"
                value={pinFilter}
                onChange={(e) => setPinFilter(e.target.value)}
                placeholder="Filter: I2C, SPI, ADC, TT, PWM, PA5..."
                className="w-full sm:w-64 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#182B49] dark:focus:ring-sky-400"
              />
            </div>

            <div className="overflow-x-auto max-h-[340px] overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-lg">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 bg-[#182B49] text-white dark:bg-slate-800">
                  <tr>
                    <th className="py-2 px-3 font-semibold">Pin</th>
                    <th className="py-2 px-3 font-semibold">Label</th>
                    <th className="py-2 px-3 font-semibold">Header / Bank</th>
                    <th className="py-2 px-3 font-semibold">Functions & Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {filteredPins.map((p, idx) => (
                    <tr
                      key={`${p.bankLabel}-${p.pin}-${p.name}-${idx}`}
                      onClick={() => setSelectedPin(p)}
                      className="cursor-pointer hover:bg-sky-50 dark:hover:bg-slate-800/70 transition"
                    >
                      <td className="py-2 px-3 font-mono font-bold text-[#182B49] dark:text-sky-300 whitespace-nowrap">
                        {p.pin}
                      </td>
                      <td className="py-2 px-3 font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        {p.name}
                      </td>
                      <td className="py-2 px-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {p.bankLabel}
                      </td>
                      <td className="py-2 px-3 text-slate-700 dark:text-slate-200">
                        {p.role}
                      </td>
                    </tr>
                  ))}
                  {filteredPins.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-6 text-center text-slate-500 dark:text-slate-400"
                      >
                        No pins match &ldquo;{pinFilter}&rdquo;.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}