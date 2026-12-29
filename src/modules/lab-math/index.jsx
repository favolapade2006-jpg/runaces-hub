import { useState } from 'react';
import ResistorDividerTab from './components/ResistorDividerTab';
import DecouplingTimerTab from './components/DecouplingTimerTab';

const TABS = [
  { id: 'dividers', label: 'Dividers & LEDs' },
  { id: 'decoupling', label: 'Decoupling & 555' },
];

export default function LabMath() {
  const [activeTab, setActiveTab] = useState('dividers');

  return (
    <section className="space-y-4">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h1 className="text-lg font-extrabold text-[#182B49] dark:text-white">
            Lab Math &amp; Bias Helpers
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Pre-power voltage dividers, E24 resistor checks, power limits, and 555 timing.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                activeTab === t.id
                  ? 'bg-[#182B49] text-white border-[#182B49] dark:bg-cyan-500 dark:text-slate-950 dark:border-cyan-400'
                  : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {activeTab === 'dividers' ? <ResistorDividerTab /> : <DecouplingTimerTab />}
    </section>
  );
}