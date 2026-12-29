import { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, MapPin, User, BookOpen } from 'lucide-react';
import { LEVELS, DAYS, SCHEDULE } from './data';

const LEVEL_KEY = 'compeng_level_v1';

function getTodayShort() {
  const idx = new Date().getDay(); // 0=Sun .. 6=Sat
  return DAYS[idx - 1] || 'Mon';
}

export default function ClassesModule() {
  const [level, setLevel] = useState(() => {
    try {
      const saved = localStorage.getItem(LEVEL_KEY);
      return LEVELS.includes(saved) ? saved : '300L';
    } catch {
      return '300L';
    }
  });
  const [day, setDay] = useState(getTodayShort);

  useEffect(() => {
    try {
      localStorage.setItem(LEVEL_KEY, level);
    } catch {
      // ignore storage errors
    }
  }, [level]);

  const levelClasses = useMemo(
    () => SCHEDULE.filter((c) => c.level === level),
    [level]
  );

  const dayClasses = useMemo(
    () =>
      levelClasses
        .filter((c) => c.day === day)
        .sort((a, b) => a.start.localeCompare(b.start)),
    [levelClasses, day]
  );

  return (
    <section className="space-y-4">
      <header className="space-y-1">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          <h1 className="text-lg font-extrabold text-[#182B49] dark:text-white">
            Classes &amp; Timetable
          </h1>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Pick your level to view daily lectures, lab venues, lecturers, and CA/Exam grading splits.
        </p>
      </header>

      {/* Level & Day Controls */}
      <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                level === lvl
                  ? 'bg-[#182B49] text-white border-[#182B49] dark:bg-sky-500 dark:text-slate-950 dark:border-sky-400'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-800'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
          {DAYS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDay(d)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                day === d
                  ? 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300'
                  : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Schedule List */}
      {dayClasses.length === 0 ? (
        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          No classes scheduled for <strong>{level}</strong> on <strong>{day}</strong>.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {dayClasses.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
                    {item.code} · {item.units}U
                  </span>
                  <h2 className="text-sm font-bold text-[#182B49] dark:text-white">
                    {item.title}
                  </h2>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                    item.type === 'Lab'
                      ? 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300'
                      : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                  }`}
                >
                  {item.type}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{item.start} – {item.end}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{item.venue}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{item.lecturer}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                  <span>CA/Exam: {item.caSplit}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}