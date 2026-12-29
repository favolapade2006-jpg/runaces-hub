import { useState, useEffect } from 'react';
import {
  Cpu,
  Search,
  Menu,
  X,
  ChevronRight,
  ArrowLeft,
  GraduationCap,
  Target,
  Calculator,
  ShieldAlert,
  Terminal,
  Tag,
  Calendar,
  Sparkles,
  LayoutGrid,
  Rocket,
  Zap,
  Layers,
  CheckCircle2,
  Clock,
  Wrench,
  Sun,
  Moon,
} from 'lucide-react';
import { modules, categories } from './registry/moduleRegistry';
import CgpaSimulator from './modules/cgpa-simulator';
import CaRescue from './modules/ca-rescue';
import LogicCalculators from './modules/logic-calculators';
import PinChecker from './modules/pin-checker';
import IcPinouts from './modules/ic-pinouts';
import LabMath from './modules/lab-math';
import ErrorDecoder from './modules/error-decoder';
import ComponentFinder from './modules/component-finder';
import ClassesModule from './modules/classes';

const THEME_STORAGE_KEY = 'compeng_theme_v1';

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access issues
  }
  return 'dark';
}

const MODULE_COMPONENTS = {
  'cgpa-simulator': CgpaSimulator,
  'ca-rescue': CaRescue,
  'logic-calculators': LogicCalculators,
  'pin-checker': PinChecker,
  'ic-pinouts': IcPinouts,
  'lab-math': LabMath,
  'error-decoder': ErrorDecoder,
  'component-finder': ComponentFinder,
  classes: ClassesModule,
};

const ICON_MAP = {
  'graduation-cap': GraduationCap,
  target: Target,
  calculator: Calculator,
  'shield-alert': ShieldAlert,
  cpu: Cpu,
  terminal: Terminal,
  tag: Tag,
  calendar: Calendar,
};

const ACCENT_STYLES = {
  emerald: {
    iconBox:
      'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25 dark:from-emerald-400 dark:to-teal-600 dark:text-slate-950',
    topBar: 'from-emerald-500 via-teal-400 to-cyan-500',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    cardHover:
      'hover:border-emerald-400/70 hover:shadow-xl hover:shadow-emerald-500/12 dark:hover:border-emerald-400/50 dark:hover:shadow-emerald-500/10',
    glowOrb: 'bg-emerald-400/18 dark:bg-emerald-500/20',
    cta: 'text-emerald-600 group-hover:text-emerald-700 dark:text-emerald-400 dark:group-hover:text-emerald-300',
    navDot: 'bg-emerald-500 dark:bg-emerald-400',
    navActive:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  },
  teal: {
    iconBox:
      'bg-gradient-to-br from-teal-500 to-cyan-600 text-white shadow-lg shadow-teal-500/25 dark:from-teal-400 dark:to-cyan-600 dark:text-slate-950',
    topBar: 'from-teal-500 via-cyan-400 to-sky-500',
    pill: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30',
    cardHover:
      'hover:border-teal-400/70 hover:shadow-xl hover:shadow-teal-500/12 dark:hover:border-teal-400/50 dark:hover:shadow-teal-500/10',
    glowOrb: 'bg-teal-400/18 dark:bg-teal-500/20',
    cta: 'text-teal-600 group-hover:text-teal-700 dark:text-teal-400 dark:group-hover:text-teal-300',
    navDot: 'bg-teal-500 dark:bg-teal-400',
    navActive:
      'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30',
  },
  cyan: {
    iconBox:
      'bg-gradient-to-br from-cyan-500 to-sky-600 text-white shadow-lg shadow-cyan-500/25 dark:from-cyan-400 dark:to-sky-600 dark:text-slate-950',
    topBar: 'from-cyan-500 via-sky-400 to-blue-500',
    pill: 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/30',
    cardHover:
      'hover:border-cyan-400/70 hover:shadow-xl hover:shadow-cyan-500/12 dark:hover:border-cyan-400/50 dark:hover:shadow-cyan-500/10',
    glowOrb: 'bg-cyan-400/18 dark:bg-cyan-500/20',
    cta: 'text-cyan-600 group-hover:text-cyan-700 dark:text-cyan-400 dark:group-hover:text-cyan-300',
    navDot: 'bg-cyan-500 dark:bg-cyan-400',
    navActive:
      'bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/30',
  },
  violet: {
    iconBox:
      'bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-lg shadow-violet-500/25 dark:from-violet-400 dark:to-fuchsia-600',
    topBar: 'from-violet-500 via-purple-400 to-fuchsia-500',
    pill: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30',
    cardHover:
      'hover:border-violet-400/70 hover:shadow-xl hover:shadow-violet-500/12 dark:hover:border-violet-400/50 dark:hover:shadow-violet-500/10',
    glowOrb: 'bg-violet-400/18 dark:bg-violet-500/20',
    cta: 'text-violet-600 group-hover:text-violet-700 dark:text-violet-400 dark:group-hover:text-violet-300',
    navDot: 'bg-violet-500 dark:bg-violet-400',
    navActive:
      'bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30',
  },
  blue: {
    iconBox:
      'bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/25 dark:from-sky-400 dark:to-indigo-600',
    topBar: 'from-sky-500 via-blue-500 to-indigo-500',
    pill: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
    cardHover:
      'hover:border-sky-400/70 hover:shadow-xl hover:shadow-sky-500/12 dark:hover:border-sky-400/50 dark:hover:shadow-sky-500/10',
    glowOrb: 'bg-indigo-400/18 dark:bg-indigo-500/20',
    cta: 'text-sky-600 group-hover:text-sky-700 dark:text-sky-400 dark:group-hover:text-sky-300',
    navDot: 'bg-sky-500 dark:bg-sky-400',
    navActive:
      'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
  },
  rose: {
    iconBox:
      'bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/25 dark:from-rose-400 dark:to-pink-600',
    topBar: 'from-rose-500 via-pink-400 to-fuchsia-500',
    pill: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
    cardHover:
      'hover:border-rose-400/70 hover:shadow-xl hover:shadow-rose-500/12 dark:hover:border-rose-400/50 dark:hover:shadow-rose-500/10',
    glowOrb: 'bg-rose-400/18 dark:bg-rose-500/20',
    cta: 'text-rose-600 group-hover:text-rose-700 dark:text-rose-400 dark:group-hover:text-rose-300',
    navDot: 'bg-rose-500 dark:bg-rose-400',
    navActive:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  },
  amber: {
    iconBox:
      'bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-lg shadow-amber-500/25 dark:from-amber-300 dark:to-orange-500',
    topBar: 'from-amber-400 via-orange-400 to-rose-400',
    pill: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    cardHover:
      'hover:border-amber-400/70 hover:shadow-xl hover:shadow-amber-500/12 dark:hover:border-amber-400/50 dark:hover:shadow-amber-500/10',
    glowOrb: 'bg-amber-400/18 dark:bg-amber-500/20',
    cta: 'text-amber-600 group-hover:text-amber-700 dark:text-amber-400 dark:group-hover:text-amber-300',
    navDot: 'bg-amber-500 dark:bg-amber-400',
    navActive:
      'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  },
};

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [activeId, setActiveId] = useState('home');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isDark = theme === 'dark';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme, isDark]);

  function toggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  const liveCount = modules.filter((m) => m.status === 'live').length;
  const progressPercent = Math.round((liveCount / modules.length) * 100);

  const filteredModules = modules.filter((m) => {
    const query = search.trim().toLowerCase();
    const matchesQuery =
      !query ||
      m.title.toLowerCase().includes(query) ||
      m.category.toLowerCase().includes(query) ||
      m.description.toLowerCase().includes(query) ||
      m.highlights.some((h) => h.toLowerCase().includes(query));
    const matchesCategory =
      selectedCategory === 'All' || m.category === selectedCategory;
    return matchesQuery && matchesCategory;
  });

  const activeModule = modules.find((m) => m.id === activeId);
  const ActiveComponent = MODULE_COMPONENTS[activeId];
  const activeStyle = ACCENT_STYLES[activeModule?.accent] || ACCENT_STYLES.emerald;
  const ActiveIcon = ICON_MAP[activeModule?.icon] || Cpu;

  function selectView(id) {
    setActiveId(id);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen bg-[#f4f7fb] dark:bg-[#060913] bg-blueprint text-slate-900 dark:text-slate-100 flex relative overflow-x-hidden transition-colors duration-200">
      <div className="pointer-events-none fixed -top-40 left-1/4 w-[28rem] h-[28rem] rounded-full bg-cyan-400/15 dark:bg-cyan-500/10 blur-3xl animate-float-slow" />
      <div className="pointer-events-none fixed top-1/3 -right-32 w-[26rem] h-[26rem] rounded-full bg-violet-400/12 dark:bg-violet-500/10 blur-3xl animate-float-slow" />
      <div className="pointer-events-none fixed -bottom-32 left-1/3 w-[24rem] h-[24rem] rounded-full bg-emerald-400/12 dark:bg-emerald-500/10 blur-3xl" />

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-xs z-20 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 w-68 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl border-r border-slate-200/90 dark:border-slate-800/80 transform transition-transform duration-200 flex flex-col lg:translate-x-0 lg:static shadow-xl lg:shadow-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-200/90 dark:border-slate-800/80">
          <button
            type="button"
            onClick={() => selectView('home')}
            className="flex items-center gap-3 text-left group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 via-cyan-500 to-indigo-500 dark:from-emerald-400 dark:via-cyan-400 dark:to-indigo-500 flex items-center justify-center text-white dark:text-slate-950 shadow-lg shadow-cyan-500/25 group-hover:scale-105 transition">
              <Cpu className="w-5 h-5 stroke-[2.4]" />
            </div>
            <div>
              <div className="font-bold text-base tracking-tight text-slate-900 dark:text-white">
                CompEng{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-cyan-600 dark:from-emerald-400 dark:to-cyan-400">
                  Hub
                </span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Engineering Toolkit
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white p-1"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
          <button
            type="button"
            onClick={() => selectView('home')}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium border transition ${
              activeId === 'home'
                ? 'bg-gradient-to-r from-emerald-50 to-cyan-50 text-slate-900 border-emerald-200 dark:from-emerald-500/20 dark:to-cyan-500/15 dark:text-white dark:border-emerald-500/30 shadow-xs'
                : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900/80 dark:hover:text-white'
            }`}
          >
            <LayoutGrid className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span>Dashboard Home</span>
          </button>

          <div className="pt-4 pb-1.5 px-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <span>Tools &amp; Modules</span>
            <span className="text-emerald-600 dark:text-emerald-400">
              {liveCount}/{modules.length}
            </span>
          </div>

          {modules.map((mod) => {
            const style = ACCENT_STYLES[mod.accent] || ACCENT_STYLES.emerald;
            const isSelected = activeId === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => selectView(mod.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm border transition ${
                  isSelected
                    ? `${style.navActive} font-medium`
                    : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900/70 dark:hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${style.navDot} ${
                      mod.status === 'live' ? 'animate-pulse' : 'opacity-65'
                    }`}
                  />
                  <span className="truncate">{mod.shortTitle}</span>
                </span>
                {mod.status === 'live' ? (
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30">
                    Live
                  </span>
                ) : (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-900 dark:text-slate-500 dark:border-slate-800">
                    Soon
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200/90 dark:border-slate-800/80">
          <div className="rounded-xl p-3.5 bg-gradient-to-br from-indigo-50 via-white to-emerald-50 border border-indigo-200/80 dark:from-indigo-950/90 dark:via-slate-900 dark:to-emerald-950/60 dark:border-indigo-500/25">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-300" />
              <span>Built for Makers &amp; Labs</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
              Open-source modular workspace. Runs locally in your browser.
            </p>
            <div className="mt-2.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-900 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500 dark:from-emerald-400 dark:via-cyan-400 dark:to-violet-400 transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <header className="h-16 sticky top-0 z-20 bg-white/80 dark:bg-slate-950/75 backdrop-blur-xl border-b border-slate-200/90 dark:border-slate-800/80 px-4 lg:px-8 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white p-1"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (activeId !== 'home') setActiveId('home');
              }}
              placeholder="Search K-Maps, CGPA, ESP32, KiCad..."
              className="w-full bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/70 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-cyan-500 dark:focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition"
            />
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white transition active:scale-95"
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 text-amber-300" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-600" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-gradient-to-r dark:from-emerald-500/15 dark:to-cyan-500/15 dark:text-emerald-300 dark:border-emerald-500/30">
              <Zap className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>v1.0 Live</span>
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {activeId === 'home' ? (
            <div className="space-y-8 animate-fade-up">
              <section className="relative overflow-hidden rounded-3xl border border-slate-200/90 dark:border-slate-700/60 bg-gradient-to-br from-white via-sky-50/90 to-indigo-50/85 dark:from-slate-900/95 dark:via-indigo-950/60 dark:to-slate-900/95 p-6 sm:p-8 lg:p-10 shadow-xl shadow-slate-200/60 dark:shadow-2xl dark:shadow-black/40">
                <div className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-cyan-400/20 dark:bg-cyan-500/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 left-10 w-72 h-72 rounded-full bg-violet-400/18 dark:bg-violet-500/20 blur-3xl" />
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 dark:via-cyan-400/60 to-transparent" />

                <div className="relative grid lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-5">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-400/30">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-300" />
                      <span>Computer Engineering &amp; Embedded Lab Hub</span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white">
                      Build smarter.{' '}
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-cyan-600 to-violet-600 dark:from-emerald-300 dark:via-cyan-300 dark:to-violet-400">
                        Ace every lab &amp; grade.
                      </span>
                    </h1>

                    <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base max-w-xl leading-relaxed">
                      One fast hub for pin-conflict checks, IC pinouts, resistor and 555 lab math, GCC/Proteus/KiCad/Vivado error decoding, local parts pricing, and CGPA planning.
                    </p>

                    <div className="flex flex-wrap gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => selectView('pin-checker')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white dark:text-slate-950 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-400 hover:brightness-105 dark:hover:brightness-110 shadow-lg shadow-emerald-500/25 transition active:scale-95"
                      >
                        <Rocket className="w-4 h-4" />
                        <span>Launch Pin Checker</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          document
                            .getElementById('modules-grid')
                            ?.scrollIntoView({ behavior: 'smooth' })
                        }
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-800 bg-white hover:bg-slate-50 border border-slate-300 dark:text-slate-100 dark:bg-slate-800/70 dark:hover:bg-slate-700/80 dark:border-slate-600/60 shadow-xs transition"
                      >
                        <Layers className="w-4 h-4 text-violet-600 dark:text-violet-300" />
                        <span>Browse All {modules.length} Tools</span>
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-5">
                    <div className="rounded-2xl bg-white/85 dark:bg-slate-950/75 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/70 p-5 space-y-4 shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Tool Suite
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {liveCount} Live Now
                        </span>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="text-slate-600 dark:text-slate-300">
                            Suite Coverage
                          </span>
                          <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-300">
                            {progressPercent}%
                          </span>
                        </div>
                        <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500 dark:from-emerald-400 dark:via-cyan-400 dark:to-violet-400 transition-all duration-500"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5 pt-1">
                        <div className="rounded-xl bg-emerald-50 border border-emerald-200/80 dark:bg-emerald-500/10 dark:border-emerald-500/20 p-3 text-center">
                          <div className="text-lg font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                            5.0
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                            GPA Scale
                          </div>
                        </div>
                        <div className="rounded-xl bg-cyan-50 border border-cyan-200/80 dark:bg-cyan-500/10 dark:border-cyan-500/20 p-3 text-center">
                          <div className="text-lg font-bold text-cyan-700 dark:text-cyan-300 tabular-nums">
                            {modules.length}
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                            Core Tools
                          </div>
                        </div>
                        <div className="rounded-xl bg-violet-50 border border-violet-200/80 dark:bg-violet-500/10 dark:border-violet-500/20 p-3 text-center">
                          <div className="text-lg font-bold text-violet-700 dark:text-violet-300 tabular-nums">
                            100%
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                            Offline Ready
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section id="modules-grid" className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      Engineering Modules
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      Pick a category or open any module to preview what is shipping next.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => {
                      const active = selectedCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                            active
                              ? 'bg-gradient-to-r from-cyan-500/15 to-violet-500/15 text-slate-900 border-cyan-400 shadow-xs dark:from-cyan-500/25 dark:to-violet-500/25 dark:text-white dark:border-cyan-400/50 dark:shadow-cyan-500/20'
                              : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:border-slate-300 dark:bg-slate-900/80 dark:text-slate-400 dark:border-slate-800 dark:hover:text-slate-200 dark:hover:border-slate-600'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {filteredModules.length === 0 ? (
                  <div className="rounded-2xl bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3 shadow-xs">
                    <p className="text-slate-600 dark:text-slate-300 text-sm">
                      No modules match{' '}
                      <strong className="text-slate-900 dark:text-white">
                        &ldquo;{search}&rdquo;
                      </strong>{' '}
                      in {selectedCategory}.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        setSelectedCategory('All');
                      }}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-50 text-cyan-700 border border-cyan-200 hover:bg-cyan-100 dark:bg-cyan-500/20 dark:text-cyan-300 dark:border-cyan-500/30 dark:hover:bg-cyan-500/30 transition"
                    >
                      Clear Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredModules.map((mod) => {
                      const style = ACCENT_STYLES[mod.accent] || ACCENT_STYLES.emerald;
                      const Icon = ICON_MAP[mod.icon] || Cpu;
                      const isLive = mod.status === 'live';

                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => selectView(mod.id)}
                          className={`group relative text-left cursor-pointer overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/80 backdrop-blur-sm border border-slate-200/90 dark:border-slate-800/90 p-5 flex flex-col justify-between shadow-sm transition-all duration-200 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 ${style.cardHover}`}
                        >
                          <div
                            className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${style.topBar} opacity-85 group-hover:opacity-100 transition`}
                          />
                          <div
                            className={`pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full ${style.glowOrb} blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                          />

                          <div className="relative space-y-4 w-full">
                            <div className="flex items-start justify-between gap-3">
                              <div
                                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105 ${style.iconBox}`}
                              >
                                <Icon className="w-6 h-6" />
                              </div>

                              <span
                                className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                                  isLive
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/35'
                                    : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-950/70 dark:text-slate-400 dark:border-slate-700/80'
                                }`}
                              >
                                {isLive ? (
                                  <>
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                                    Live
                                  </>
                                ) : (
                                  <>
                                    <Clock className="w-3 h-3" />
                                    {mod.badge}
                                  </>
                                )}
                              </span>
                            </div>

                            <div>
                              <span
                                className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded-md border mb-2 ${style.pill}`}
                              >
                                {mod.category}
                              </span>
                              <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug">
                                {mod.title}
                              </h3>
                              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                                {mod.description}
                              </p>
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                              {mod.highlights.map((item) => (
                                <span
                                  key={item}
                                  className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-950/80 dark:text-slate-300 dark:border-slate-800"
                                >
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="relative w-full mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-semibold">
                            <span className={`flex items-center gap-1 transition ${style.cta}`}>
                              <span>{isLive ? 'Open Tool' : 'Preview Module'}</span>
                              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </span>
                            {isLive && (
                              <span className="text-[11px] font-normal text-slate-500">
                                Ready to use
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          ) : ActiveComponent ? (
            <div className="space-y-4 animate-fade-up">
              <button
                type="button"
                onClick={() => selectView('home')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:text-cyan-700 hover:border-cyan-300 dark:bg-slate-900/80 dark:border-slate-800 dark:text-slate-300 dark:hover:text-cyan-300 dark:hover:border-cyan-500/40 shadow-xs transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Dashboard</span>
              </button>
              <ActiveComponent />
            </div>
          ) : (
            <div className="animate-fade-up space-y-4">
              <button
                type="button"
                onClick={() => selectView('home')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:text-cyan-700 hover:border-cyan-300 dark:bg-slate-900/80 dark:border-slate-800 dark:text-slate-300 dark:hover:text-cyan-300 dark:hover:border-cyan-500/40 shadow-xs transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Dashboard</span>
              </button>

              <div className="relative overflow-hidden rounded-3xl bg-white/95 dark:bg-slate-900/85 border border-slate-200/90 dark:border-slate-700/70 p-6 sm:p-10 shadow-xl shadow-slate-200/60 dark:shadow-black/40">
                <div
                  className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${activeStyle.topBar}`}
                />
                <div
                  className={`pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full ${activeStyle.glowOrb} blur-3xl`}
                />

                <div className="relative space-y-5 max-w-2xl">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center ${activeStyle.iconBox}`}
                  >
                    <ActiveIcon className="w-7 h-7" />
                  </div>

                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 dark:bg-slate-950/80 dark:border-slate-700 dark:text-slate-300 mb-3">
                      <Wrench className="w-3.5 h-3.5 text-amber-500 dark:text-amber-300" />
                      <span>{activeModule?.category} · In Queue</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                      {activeModule?.title}
                    </h1>
                    <p className="text-slate-600 dark:text-slate-300 mt-2 text-sm sm:text-base leading-relaxed">
                      {activeModule?.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {activeModule?.highlights?.map((item) => (
                      <span
                        key={item}
                        className={`text-xs font-medium px-3 py-1 rounded-lg border ${activeStyle.pill}`}
                      >
                        {item}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => selectView('pin-checker')}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-emerald-500 to-cyan-500 dark:from-emerald-400 dark:to-cyan-400 text-white dark:text-slate-950 hover:brightness-105 dark:hover:brightness-110 shadow-md shadow-emerald-500/20 transition"
                    >
                      <Rocket className="w-4 h-4" />
                      <span>Try Live Pin Checker</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectView('home')}
                      className="px-4 py-2 rounded-xl text-sm font-medium bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200 dark:bg-slate-800/80 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-700 transition"
                    >
                      Return to Hub
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}