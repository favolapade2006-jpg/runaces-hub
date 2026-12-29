import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { BOARDS } from '../data';

const FILTERS = [
  { id: 'all', label: 'All Pins' },
  { id: 'safe', label: 'Safe General' },
  { id: 'ft', label: '5V Tolerant' },
  { id: 'adc', label: 'ADC' },
  { id: 'comms', label: 'I2C / SPI / UART' },
  { id: 'pwm', label: 'PWM' },
  { id: 'avoid', label: 'Caution / Avoid' },
];

export default function BoardReferenceTab() {
  const [boardId, setBoardId] = useState('esp32');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const board = BOARDS[boardId];

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return board.pins.filter((p) => {
      if (filter === 'safe' && p.status !== 'safe') return false;
      if (filter === 'ft' && !p.fiveVoltTolerant) return false;
      if (filter === 'adc' && !p.adc) return false;
      if (filter === 'comms' && !p.i2c && !p.spi && !p.uart) return false;
      if (filter === 'pwm' && !p.pwm) return false;
      if (filter === 'avoid' && !['caution', 'avoid', 'danger'].includes(p.status)) return false;

      if (!q) return true;
      return (
        p.label.toLowerCase().includes(q) ||
        p.functions.some((f) => f.toLowerCase().includes(q)) ||
        (p.bootNote && p.bootNote.toLowerCase().includes(q))
      );
    });
  }, [board, filter, query]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {Object.values(BOARDS).map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBoardId(b.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  boardId === b.id
                    ? 'bg-cyan-50 text-cyan-800 border-cyan-300 dark:bg-cyan-500/20 dark:text-cyan-300 dark:border-cyan-500/40'
                    : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800'
                }`}
              >
                {b.shortName}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter pin, I2C, strapping..."
              className="w-full text-xs rounded-xl pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-[#182B49] dark:text-white focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                filter === f.id
                  ? 'bg-[#182B49] text-white border-[#182B49] dark:bg-cyan-500/25 dark:text-cyan-200 dark:border-cyan-400/50'
                  : 'bg-white text-slate-600 border-slate-200 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <ul className="text-[11px] text-slate-600 dark:text-slate-400 space-y-1 pt-1 list-disc list-inside">
          {board.notes.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
          <table className="w-full text-xs text-left">
            <thead className="sticky top-0 bg-slate-100 dark:bg-slate-950 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-2.5">Pin</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">5V Input</th>
                <th className="px-3 py-2.5">Functions</th>
                <th className="px-4 py-2.5">Gotchas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {rows.map((p) => {
                const badgeStyle =
                  p.status === 'danger'
                    ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300'
                    : p.status === 'avoid'
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                    : p.status === 'caution'
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300';

                return (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/35">
                    <td className="px-4 py-2.5 font-mono font-extrabold text-[#182B49] dark:text-white whitespace-nowrap">
                      {p.label}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${badgeStyle}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap font-mono font-semibold">
                      {p.fiveVoltTolerant ? (
                        <span className="text-emerald-700 dark:text-emerald-400">YES (FT)</span>
                      ) : (
                        <span className="text-red-600 dark:text-red-400">NO (3.3 V)</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">
                      {p.functions.join(' · ')}
                    </td>
                    <td className="px-4 py-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {p.bootNote || p.timerNote || '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}