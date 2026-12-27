'use client';
import { useEffect, useState } from 'react';
import { complete } from '@/components/RemindersView';
import FocusTimer, { type useTimer } from '@/components/FocusTimer';
import HatchCard from '@/components/HatchCard';
import Art from '@/components/Art';
import { dayKey, uid } from '@/lib/storage';
import type { PlannerData, Task, ViewProps } from '@/types/planner';

type Status = 'To Do' | 'In Progress' | 'Done';
const statusOf = (t: Task): Status => (t.done ? 'Done' : t.started ? 'In Progress' : 'To Do');
const chip: Record<Status, string> = { 'To Do': 'bg-indigo-500/25', 'In Progress': 'bg-amber-500/30', Done: 'bg-emerald-500/30' };
const fade = '[mask-image:linear-gradient(transparent,black_50%)]';
const quotes = ['A calmer mind creates a brighter tomorrow.', 'Start small. Small still counts.', 'One task at a time is enough.', 'Rest is part of the work.', 'Progress grows quietly.', 'Begin before you feel ready.', 'Be as kind to yourself as to a friend.', 'Today’s effort is tomorrow’s ease.', 'Slow is fine. Keep going.', 'You can restart at any hour.', 'Clear one thing and breathe.', 'Curiosity makes study lighter.', 'Done gently is still done.', 'Your pace is a good pace.'];
const newTask = (title: string, started = false, done = false): Task => ({ id: uid(), title, date: dayKey(), block: 'Unscheduled', priority: 'Medium', done, top: false, goalId: '', started });

export default function HomeView({ data, update, now, onGoals, timer }: ViewProps & { now: Date; onGoals: () => void; timer: ReturnType<typeof useTimer> }) {
  const [filter, setFilter] = useState<'All' | 'Unfinished' | Status>('All');
  const [month, setMonth] = useState(0);
  const today = data.tasks.filter(t => t.date === dayKey(0, now));
  const old = data.tasks.filter(t => !t.done && t.date < dayKey(0, now));
  const count = (s: Status) => today.filter(t => statusOf(t) === s).length;
  const done = count('Done');
  const a = today.length ? (done / today.length) * 360 : 0;
  const b = today.length ? a + (count('In Progress') / today.length) * 360 : 0;
  const quick = data.quick ?? [];
  const goal = data.goals[0];
  const first = new Date(now.getFullYear(), now.getMonth() + month, 1);
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const quote = quotes[Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000) % quotes.length];
  const clear = (what: string, fn: () => void) => confirm(`Clear all ${what}? This can’t be undone.`) && fn();
  const hello = now.getHours() < 12 ? 'Morning' : now.getHours() < 18 ? 'Afternoon' : 'Evening';

  const patch = (id: string, p: Partial<Task>) => update(d => ({ ...d, tasks: d.tasks.map(t => (t.id === id ? { ...t, ...p } : t)) }));
  const ask = (q: string, fn: (v: string) => void) => { const v = prompt(q)?.trim(); if (v) fn(v); };
  const cycle = (t: Task) => patch(t.id, statusOf(t) === 'To Do' ? { started: true } : statusOf(t) === 'In Progress' ? { done: true, started: false } : { done: false });

  return (
    <div className="flex flex-col gap-5">
      <header className="md:-mt-14 shrink-0 flex flex-wrap items-center justify-between gap-4 px-2 [text-shadow:0_1px_8px_white] dark:[text-shadow:0_1px_8px_black]">
        <div className="greet"><h1 className="text-4xl">Good {hello}{data.name ? `, ${data.name}` : ''} 🪐</h1><p className="mt-1 text-lg">Small steps today, a brighter orbit tomorrow ✨</p></div>
        <blockquote className="card max-w-xs md:mr-60 [text-shadow:none]">“Consistent progress builds the life you dream of.” 🌙</blockquote>
      </header>
      <HatchCard data={data} update={update} />
      <div className="grid gap-5 xl:grid-cols-[618fr_330fr_320px]">
        <div className="xl:col-span-2 flex flex-col gap-5 min-w-0">
          <div className="grid gap-5 md:grid-cols-2">
            <section className="card">
              <div className="flex justify-between"><h2 className="font-medium text-lg">☑ Today’s Progress</h2><span className="text-4xl" aria-hidden>🪐</span></div>
              <div className="flex items-center gap-8 mt-3">
                <div className="size-32 rounded-full grid place-items-center shrink-0" style={{ background: `conic-gradient(#63d6b8 ${a}deg,#86a8f5 ${a}deg ${b}deg,#4c3d99 ${b}deg)` }}>
                  <div className="size-26 rounded-full bg-white dark:bg-[#0d0f3a] grid place-content-center text-center"><b className="text-2xl">{done}/{today.length}</b>tasks</div>
                </div>
                <ul className="space-y-2"><li>🟢 {done} Completed</li><li>🟡 {count('In Progress')} In Progress</li><li>🟣 {count('To Do')} Pending</li></ul>
              </div>
            </section>
            <section id="timer" className="card panel">
              <Art name="planet" className={`absolute right-0 bottom-0 h-40 [mask-image:linear-gradient(90deg,transparent,black_40%)]`} />
              <h2 className="font-medium text-lg">⏱ Focus Timer</h2>
              <FocusTimer timer={timer} />
            </section>
          </div>
          <div className="grid gap-5 lg:grid-cols-[618fr_330fr] flex-1">
            <section className="card min-h-96">
              <div className="flex justify-between"><h2 className="font-medium text-lg">☑ Today’s Tasks</h2><button className="btn ml-auto mr-2" onClick={() => clear('of today’s tasks', () => update(d => ({ ...d, tasks: d.tasks.filter(t => t.date !== dayKey()) })))}>Clear all</button><button className="btn" onClick={() => ask('New task for today', v => update(d => ({ ...d, tasks: [...d.tasks, newTask(v)] })))}>＋ Add Task</button></div>
              <div className="flex flex-wrap gap-2 my-2">{(['All', 'To Do', 'In Progress', 'Done', 'Unfinished'] as const).map(f => <button key={f} className={`btn !rounded-full !py-1 ${filter === f ? 'primary' : ''}`} onClick={() => setFilter(f)}>{f}{f === 'Unfinished' && old.length > 0 ? ` (${old.length})` : ''}</button>)}</div>
              <div className="grid sm:grid-cols-2 gap-2">
              {today.filter(t => filter === 'All' || statusOf(t) === filter).map(t => (
                <div key={t.id} className="tile flex flex-wrap items-center gap-2">
                  <input type="checkbox" checked={t.done} aria-label={`Complete ${t.title}`} onChange={() => patch(t.id, { done: !t.done, started: false })} />
                  <span className="flex-1">{t.title}</span>
                  <button className={`rounded-md w-28 py-1.5 text-sm cursor-pointer ${chip[statusOf(t)]}`} title="Change status" onClick={() => cycle(t)}>{statusOf(t)}</button>
                  <button className="text-xl px-1 cursor-pointer" aria-label={`Delete ${t.title}`} onClick={() => confirm(`Delete “${t.title}”?`) && update(d => ({ ...d, tasks: d.tasks.filter(x => x.id !== t.id) }))}>✕</button>
                </div>
              ))}
              
              </div>
              {filter !== 'Unfinished' && !today.length && <p className="text-sm py-2">No tasks for today yet.</p>}
              {filter === 'Unfinished' && (
                <>
                  {!old.length && <p className="text-sm py-2">Nothing left from earlier days.</p>}
                  {old.length > 0 && <button className="btn mb-2" onClick={() => update(d => ({ ...d, tasks: d.tasks.map(t => (!t.done && t.date < dayKey() ? { ...t, date: dayKey(), top: false } : t)) }))}>Move all to today</button>}
                  <div className="grid sm:grid-cols-2 gap-2">
                    {old.map(t => <div key={t.id} className="tile flex items-center gap-2">
                      <input type="checkbox" checked={false} aria-label={`Complete ${t.title}`} onChange={() => patch(t.id, { done: true })} />
                      <span className="flex-1">{t.title}<small className="block">from {t.date}</small></span>
                      <button className="btn !py-1" onClick={() => patch(t.id, { date: dayKey(), top: false })}>Today</button>
                    </div>)}
                  </div>
                </>
              )}
            </section>
            <section id="notes" className="card panel min-h-96 pb-24">
              <Art name="ring" className={`absolute right-2 bottom-2 ${fade}`} />
              <div className="flex flex-wrap justify-between gap-2 mb-2"><h2 className="font-medium text-lg">📄 Quick Notes</h2><button className="btn ml-auto mr-2" onClick={() => clear('notes', () => update(d => ({ ...d, quick: [] })))}>Clear all</button></div>
              <div className="space-y-2">{quick.map(q => <label key={q.id} className="tile flex gap-2 items-start"><input type="checkbox" checked={q.done} onChange={() => update(d => ({ ...d, quick: d.quick?.map(x => (x.id === q.id ? { ...x, done: !x.done } : x)) }))} /><span className={`flex-1 ${q.done ? 'done' : ''}`}>{q.title}</span><button type="button" aria-label={`Delete ${q.title}`} className="cursor-pointer px-1" onClick={e => { e.preventDefault(); update(d => ({ ...d, quick: d.quick?.filter(x => x.id !== q.id) })); }}>✕</button></label>)}</div>
              <button className="py-2 cursor-pointer text-indigo-700 dark:text-indigo-300" onClick={() => ask('New note', title => update(d => ({ ...d, quick: [...(d.quick ?? []), { id: uid(), title, done: false }] })))}>＋ Add a note…</button>
            </section>
          </div>
        </div>
        <div className="flex flex-col gap-5">
          <section className="card panel min-h-28 shrink-0">
            <Art name="goal" className={`absolute bottom-0 left-0 w-full ${fade}`} />
            <div className="flex justify-between"><h2 className="font-medium text-lg">🎯 Today’s Goal</h2><button className="text-2xl cursor-pointer" aria-label="Open goals" onClick={onGoals}>→</button></div><p className="pl-7">{goal?.title ?? 'Add one in Goals'}</p>
          </section>
          <section id="calendar" className="card shrink-0">
            <div className="flex justify-between mb-2"><button className="btn" aria-label="Previous month" onClick={() => setMonth(month - 1)}>‹</button><h2 className="font-medium self-center">{first.toLocaleDateString('en', { month: 'long', year: 'numeric' })}</h2><button className="btn" aria-label="Next month" onClick={() => setMonth(month + 1)}>›</button></div>
            <div className="grid grid-cols-7 text-center text-sm gap-y-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <b key={d} className="font-normal opacity-80">{d}</b>)}
              {Array.from({ length: first.getDay() }, (_, i) => <span key={`x${i}`} />)}
              {Array.from({ length: days }, (_, i) => <span key={i} className={`mx-auto size-7 leading-7 rounded-full ${month === 0 && i + 1 === now.getDate() ? 'bg-indigo-600 text-white' : ''}`}>{i + 1}</span>)}
            </div>
          </section>
          <section className="card flex-1 min-h-44 flex flex-col overflow-hidden">
            <h2 className="font-medium text-lg">👥 Today’s Quote</h2><p className="mt-1">“{quote}”</p>
            <div className="mt-auto -mx-4 -mb-4 h-16 shrink"><Art name="quote" className={`size-full object-cover ${fade}`} /></div>
          </section>
        </div>
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <section className="card min-h-56">
          <div className="flex justify-between items-center"><h2 className="font-medium text-lg">🔔 Reminders</h2><button className="btn !py-1 ml-auto mr-2" onClick={() => clear('reminders', () => update(d => ({ ...d, reminders: [] })))}>Clear all</button><button className="btn !py-1" onClick={() => ask('Remind me to…', title => { const time = prompt('At what time? (24-hour, like 19:00)', '19:00') ?? ''; if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return alert('Use a time like 19:00'); update(d => ({ ...d, reminders: [...d.reminders, { id: uid(), title, due: `${dayKey()}T${time}`, repeat: 'none', done: false, notified: false }] })); })}>＋ Add</button></div>
          {!data.reminders.some(r => !r.done) && <p className="py-2 text-sm">No reminders yet.</p>}
          <div className="grid sm:grid-cols-2 gap-2 mt-2">
          {data.reminders.filter(r => !r.done).sort((x, y) => x.due.localeCompare(y.due)).slice(0, 4).map(r => {
            const day = r.due.slice(0, 10);
            return (
              <div key={r.id} className="tile flex flex-wrap items-center gap-2">
                <button className="size-6 shrink-0 rounded-full border-2 border-indigo-400 cursor-pointer" aria-label={`Complete ${r.title}`} onClick={() => update(d => ({ ...d, reminders: d.reminders.map(x => (x.id === r.id ? complete(x) : x)) }))} />
                <span className="flex-1">{r.title}</span>
                <small>{day === dayKey() ? 'Today' : day === dayKey(1) ? 'Tomorrow' : day}, {new Date(r.due).toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' })}</small>
                <button className="text-xl px-1 cursor-pointer" aria-label={`Delete ${r.title}`} onClick={() => confirm(`Delete “${r.title}”?`) && update(d => ({ ...d, reminders: d.reminders.filter(x => x.id !== r.id) }))}>✕</button>
              </div>
            );
          })}
          </div>
        </section>
        <div role="img" aria-label="You’re doing great" className="min-h-56 overflow-hidden rounded-2xl"><Art name="calm" className="size-full object-cover" /></div>
      </div>
    </div>
  );
}
