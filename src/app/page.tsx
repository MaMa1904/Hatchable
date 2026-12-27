'use client';
import { useEffect, useState } from 'react';
import HomeView from '@/components/HomeView';
import SettingsView from '@/components/SettingsView';
import CalendarView from '@/components/CalendarView';
import NotesView from '@/components/NotesView';
import FocusTimer, { useTimer } from '@/components/FocusTimer';
import { dayKey } from '@/lib/storage';
import Poppers from '@/components/Poppers';
import PetsView from '@/components/PetsView';
import Sidebar from '@/components/Sidebar';
import PlannerView from '@/components/PlannerView';
import GoalsView from '@/components/GoalsView';
import CalmCorner from '@/components/CalmCorner';
import RemindersView from '@/components/RemindersView';
import { load, save } from '@/lib/storage';
import type { PlannerData, Tab, Update } from '@/types/planner';

export default function Home() {
  const [data, setData] = useState<PlannerData | null>(null);
  const [tab, setTab] = useState<Tab>('home');
  const [now, setNow] = useState(() => new Date());
  const [failed, setFailed] = useState(false);

  const update: Update = fn => setData(d => (d ? fn(d) : d));

  const timer = useTimer(data?.tasks.filter(t => t.date === dayKey(0, now)) ?? []);

  useEffect(() => {
    setData(load());
    const t = setInterval(() => setNow(new Date()), 15000);
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') navigator.serviceWorker.register('/sw.js').catch(() => {});
    return () => clearInterval(t);
  }, []);
  useEffect(() => { if (data) setFailed(!save(data)); }, [data]);
  const night = data?.theme === 'night' || (data?.theme === 'auto' && (now.getHours() >= 18 || now.getHours() < 6));
  useEffect(() => { document.body.classList.toggle('night', night); }, [night]);
  useEffect(() => {
    if (!data || !('Notification' in window) || Notification.permission !== 'granted') return;
    const due = data.reminders.filter(r => !r.done && !r.notified && new Date(r.due) <= now);
    if (!due.length) return;
    try { due.forEach(r => new Notification(r.title, { tag: r.id })); } catch { return; }
    update(d => ({ ...d, reminders: d.reminders.map(r => (due.some(x => x.id === r.id) ? { ...r, notified: true } : r)) }));
  }, [data, now]);

  useEffect(() => {
    const fonts: Record<string, string> = { Rounded: 'Lexend, system-ui, sans-serif', Clean: 'system-ui, sans-serif', Book: 'Georgia, serif', Handwritten: '"Comic Sans MS", "Comic Neue", cursive', Typewriter: 'ui-monospace, monospace' };
    document.documentElement.style.fontSize = `${data?.textSize ?? 16}px`;
    document.body.style.fontFamily = fonts[data?.font ?? 'Rounded'] ?? fonts.Rounded;
  }, [data?.textSize, data?.font]);

  if (!data) return <p className="p-8">Loading your planner…</p>;
  const props = { data, update };
  return (
    <>
      <Poppers data={data} onFinish={found => update(d => {
        const r = d.rewards ?? { keys: [], days: {} };
        const fresh = found.filter(k => !r.keys.includes(k));
        const day = dayKey();
        return fresh.length ? { ...d, rewards: { keys: [...r.keys, ...fresh], days: { ...r.days, [day]: (r.days[day] ?? 0) + fresh.length } } } : d;
      })} /><div className="wall day-wall" /><div className="wall night-wall" style={{ opacity: night ? 1 : 0 }} />
      <div className="md:flex min-h-screen md:h-screen md:overflow-hidden">
        <Sidebar {...props} tab={tab} setTab={setTab} now={now} />
        <main className="flex-1 min-w-0 p-4 md:p-3 md:h-full md:p-6 overflow-y-auto no-bar flex flex-col gap-3">
          <div role="group" aria-label="Theme" className="card !p-1 !rounded-full self-end shrink-0 flex gap-1">
            {(['day', 'night'] as const).map(m => <button key={m} aria-pressed={night === (m === 'night')} className={`rounded-full px-5 py-1 cursor-pointer ${night === (m === 'night') ? 'bg-indigo-600 text-white' : ''}`} onClick={() => update(d => ({ ...d, theme: m }))}>{m === 'day' ? '☀️ Day' : '🌙 Night'}</button>)}
          </div>
          {failed && <p role="alert" className="card">Changes can’t be saved in this browser. Export a backup now.</p>}
          {/* Calm Corner stays mounted so its timers keep running */}
          <div hidden={tab !== 'calm'} className="w-full max-w-4xl mx-auto"><CalmCorner {...props} /></div>
          <div hidden={tab !== 'home'} className="shrink-0"><HomeView {...props} now={now} onGoals={() => setTab('goals')} timer={timer} /></div>
          {tab === 'settings' && <div className="w-full max-w-2xl mx-auto"><SettingsView {...props} /></div>}
          {tab === 'calendar' && <div className="w-full max-w-4xl mx-auto shrink-0"><CalendarView {...props} /></div>}
          {tab === 'notes' && <div className="w-full max-w-4xl mx-auto shrink-0"><NotesView {...props} /></div>}
          {tab === 'timer' && <div className="w-full max-w-4xl mx-auto shrink-0"><section className="card py-10"><h1 className="text-2xl text-center">Focus Timer</h1><FocusTimer timer={timer} big /></section></div>}
          {tab === 'pets' && <div className="w-full max-w-4xl mx-auto shrink-0"><PetsView {...props} /></div>}
          {tab === 'planner' && <div className="w-full max-w-6xl mx-auto"><PlannerView {...props} /></div>}
          {tab === 'goals' && <div className="w-full max-w-4xl mx-auto"><GoalsView {...props} /></div>}
          {tab === 'reminders' && <div className="w-full max-w-4xl mx-auto"><RemindersView {...props} /></div>}
        </main>
      </div>
    </>
  );
}
