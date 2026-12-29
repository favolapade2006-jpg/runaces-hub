import { useState } from 'react';
import { ShieldAlert, Cable, Cpu, TableProperties } from 'lucide-react';
import PinValidatorTab from './components/PinValidatorTab';
import I2cCheckerTab from './components/I2cCheckerTab';
import BoardReferenceTab from './components/BoardReferenceTab';

const TABS = [
  { id: 'validator', label: 'Pin & Voltage Checker', icon: Cable },
  { id: 'i2c', label: 'I2C Collision Checker', icon: Cpu },
  { id: 'reference', label: 'Safe Pin Matrix', icon: TableProperties },
];

export default function PinChecker() {
  const [activeTab, setActiveTab] = useState('validator');

  return (
    <div className="space-y-5">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 bg-violet-50 border border-violet-200 dark:text-violet-300 dark:bg-violet-500/15 dark:border-violet-500/30 px-2.5 py-1 rounded-full mb-2">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Engineering & Labs · Pre-Power Safety</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#182B49] dark:text-white tracking-tight">
          Pre-Lab Pin-Conflict & Voltage Checker
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Catch 5 V vs 3.3 V hazards, ESP32 boot/ADC2 traps, STM32 non-FT pins, and I2C address collisions before powering your breadboard.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition ${
                active
                  ? 'bg-gradient-to-r from-violet-500/15 to-cyan-500/15 text-[#182B49] border-violet-400/70 dark:text-white dark:border-violet-400/50 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800 dark:hover:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-violet-600 dark:text-violet-400' : ''}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'validator' && <PinValidatorTab />}
      {activeTab === 'i2c' && <I2cCheckerTab />}
      {activeTab === 'reference' && <BoardReferenceTab />}
    </div>
  );
}