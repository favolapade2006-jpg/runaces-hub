import { useState } from 'react';
import { Cpu, Layers, Wrench } from 'lucide-react';
import { IC_CATALOG } from './data';
import ExplorerTab from './components/ExplorerTab';
import LabHelpersTab from './components/LabHelpersTab';

const TABS = [
  { id: 'explorer', label: 'Interactive Pinout Explorer', icon: Layers },
  { id: 'helpers', label: '555, LM317 & Trap Table', icon: Wrench },
];

export default function IcPinouts() {
  const [activeTab, setActiveTab] = useState('explorer');

  return (
    <div className="space-y-5">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 dark:text-amber-300 dark:bg-amber-500/15 dark:border-amber-500/30 px-2.5 py-1 rounded-full mb-2">
          <Cpu className="w-3.5 h-3.5" />
          <span>Engineering & Labs · Offline Datasheet Vault</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#182B49] dark:text-white tracking-tight">
          Interactive IC Pinout & Lab Cheat-Sheet
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Top-view and front-view diagrams for 38 lab ICs, transistors, regulators, and microcontrollers — with trap-pin warnings, 555 timing math, and LM317 heat checks.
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
                  ? 'bg-gradient-to-r from-amber-500/15 to-cyan-500/15 text-[#182B49] border-amber-400/70 dark:text-white dark:border-amber-400/50 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800 dark:hover:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-amber-600 dark:text-amber-400' : ''}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'explorer' && <ExplorerTab catalog={IC_CATALOG} />}
      {activeTab === 'helpers' && <LabHelpersTab />}
    </div>
  );
}