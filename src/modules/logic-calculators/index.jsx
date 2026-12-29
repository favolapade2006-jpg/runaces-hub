import { useState } from 'react';
import { Calculator, Table2, Grid3x3, Binary, Network } from 'lucide-react';
import TruthTableTab from './components/TruthTableTab';
import KMapTab from './components/KMapTab';
import BaseIeeeTab from './components/BaseIeeeTab';
import SubnetTab from './components/SubnetTab';

const TABS = [
  { id: 'truth-table', label: 'Truth Table', icon: Table2 },
  { id: 'kmap', label: 'K-Map Simplifier', icon: Grid3x3 },
  { id: 'base-ieee', label: 'Base & IEEE-754', icon: Binary },
  { id: 'subnet', label: 'IPv4 Subnetting', icon: Network },
];

export default function LogicCalculators() {
  const [activeTab, setActiveTab] = useState('truth-table');

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-700 bg-cyan-50 border border-cyan-200 dark:text-cyan-300 dark:bg-cyan-500/15 dark:border-cyan-500/30 px-2.5 py-1 rounded-full mb-2">
          <Calculator className="w-3.5 h-3.5" />
          <span>Engineering & Labs · Offline Ready</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#182B49] dark:text-white tracking-tight">
          Digital Logic, Base & Circuit Tools
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Evaluate Boolean expressions, minimize K-Maps with don&apos;t-cares, flip IEEE-754 float bits live, and split IPv4 CIDR blocks.
        </p>
      </div>

      {/* Tabs */}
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
                  ? 'bg-gradient-to-r from-cyan-500/15 to-indigo-500/15 text-[#182B49] border-cyan-400/70 dark:from-cyan-500/20 dark:to-indigo-500/20 dark:text-white dark:border-cyan-400/50 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800 dark:hover:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-cyan-600 dark:text-cyan-400' : ''}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tool */}
      {activeTab === 'truth-table' && <TruthTableTab />}
      {activeTab === 'kmap' && <KMapTab />}
      {activeTab === 'base-ieee' && <BaseIeeeTab />}
      {activeTab === 'subnet' && <SubnetTab />}
    </div>
  );
}