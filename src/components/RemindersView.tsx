'use client';
import { useState } from 'react';
import { dayKey, uid } from '@/lib/storage';
import type { Reminder, Repeat, ViewProps } from '@/types/planner';

export function complete(r: Reminder): Reminder {
  if (r.repeat === 'none') return { ...r, done: !r.done };
  const d = new Date(r.due);
  do d.setDate(d.getDate() + (r.repeat === 'daily' ? 1 : 7)); while (d <= new Date());
  return { ...r, due: `${dayKey(0, d)}T${r.due.slice(11)}`, notified: false };
}

export default function RemindersView({ data, update }: ViewProps) {
  const [title, setTitle] = useState('');
  const [due, setDue] = useState(`${dayKey(1)}T09:00`);
  const [repeat, setRepeat] = useState<Repeat>('none');
  const [permission, setPermission] = useState(() => ('Notification' in window ? Notification.permission : 'unsupported'));
  const overdue = data.tasks.filter(t => !t.done && t.date < dayKey());
  return (
    <div className="space-y-4 enter">
      <form className="card flex flex-wrap gap-2" onSubmit={e => {
        e.preventDefault();
        if (!title.trim() || !due) return;
        update(d => ({ ...d, reminders: [...d.reminders, { id: uid(), title: title.trim(), due, repeat, done: false, notified: false }] })); setTitle('');
      }}>
        <h1 className="w-full text-2xl font-bold">Reminders, habits & deadlines</h1>
        <input className="field flex-1 basis-52" placeholder="Remind me to…" aria-label="Reminder" value={title} onChange={e => setTitle(e.target.value)} />
        <input className="field" type="datetime-local" aria-label="Due" required value={due} onChange={e => setDue(e.target.value)} />
        <select className="field" aria-label="Repeat" value={repeat} onChange={e => setRepeat(e.target.value as Repeat)}><option value="none">Once</option><option value="daily">Daily</option><option value="weekly">Weekly</option></select>
        <button className="btn primary">Add reminder</button>
        {permission === 'default' && <button type="button" className="btn" onClick={async () => setPermission(await Notification.requestPermission())}>Turn on notifications</button>}
        <p className="w-full text-sm">Notifications appear only while the planner is open.</p>
      </form>
      <div className="flex gap-2">
        <button className="btn card !py-2" onClick={() => update(d => ({ ...d, reminders: d.reminders.filter(r => !r.done) }))}>Clear completed</button>
        <button className="btn card !py-2" onClick={() => confirm('Clear all reminders?') && update(d => ({ ...d, reminders: [] }))}>Clear all</button>
      </div>
      <ul className="card grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {!data.reminders.length && <li>No reminders yet.</li>}
        {[...data.reminders].sort((a, b) => Number(a.done) - Number(b.done) || a.due.localeCompare(b.due)).map(r => (
          <li key={r.id} className="tile flex items-start gap-2">
            <input type="checkbox" checked={r.done} aria-label={`Complete ${r.title}`} onChange={() => update(d => ({ ...d, reminders: d.reminders.map(x => (x.id === r.id ? complete(x) : x)) }))} />
            <span className={`flex-1 ${r.done ? 'done' : ''}`}>{r.title}<small className="block">{new Date(r.due).toLocaleString()}{r.repeat !== 'none' && `, repeats ${r.repeat}`}{!r.done && new Date(r.due) < new Date() && <b className="text-rose-800 dark:text-rose-300"> Overdue</b>}</small></span>
            <button className="btn" aria-label="Delete reminder" onClick={() => update(d => ({ ...d, reminders: d.reminders.filter(x => x.id !== r.id) }))}>✕</button>
          </li>
        ))}
      </ul>
      <section className="card">
        <h2 className="font-bold">Carryover from earlier days</h2>
        {!overdue.length && <p className="text-sm">Nothing left behind.</p>}
        {overdue.map(t => <div key={t.id} className="tile flex items-center justify-between gap-2 mt-2"><span>{t.title} <small>({t.date})</small></span>
          <button className="btn" onClick={() => update(d => ({ ...d, tasks: d.tasks.map(x => (x.id === t.id ? { ...x, date: dayKey(1), top: false } : x)) }))}>Move to tomorrow</button></div>)}
      </section>
    </div>
  );
}
