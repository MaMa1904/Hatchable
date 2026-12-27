import { useState } from 'react';
import { dayKey, uid } from '@/lib/storage';
import type { ViewProps } from '@/types/planner';

export default function CalendarView({ data, update }: ViewProps) {
  const [month, setMonth] = useState(0);
  const [picked, setPicked] = useState(dayKey());
  const [title, setTitle] = useState('');
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() + month, 1);
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const tasks = data.tasks.filter(t => t.date === picked);
  return (
    <div className="space-y-4 enter">
      <section className="card">
        <div className="flex justify-between items-center mb-4"><button className="btn" aria-label="Previous month" onClick={() => setMonth(month - 1)}>‹</button><h1 className="text-2xl">{first.toLocaleDateString('en', { month: 'long', year: 'numeric' })}</h1><button className="btn" aria-label="Next month" onClick={() => setMonth(month + 1)}>›</button></div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <b key={d} className="font-normal">{d}</b>)}
          {Array.from({ length: first.getDay() }, (_, i) => <span key={`x${i}`} />)}
          {Array.from({ length: count }, (_, i) => {
            const key = dayKey(i, first);
            const busy = data.tasks.some(t => t.date === key);
            return <button key={key} aria-pressed={key === picked} onClick={() => setPicked(key)} className={`h-14 rounded-lg cursor-pointer ${key === picked ? 'bg-indigo-600 text-white' : 'bg-indigo-500/10'}`}>{i + 1}<span className="block h-3 leading-3">{busy ? '•' : ''}</span></button>;
          })}
        </div>
      </section>
      <section className="card">
        <h2 className="text-lg">Tasks on {new Date(picked + 'T12:00').toLocaleDateString('en', { day: 'numeric', month: 'long' })}</h2>
        <div className="grid sm:grid-cols-3 gap-2 my-2">{tasks.map(t => <div key={t.id} className="tile flex items-center gap-2">
          <input type="checkbox" aria-label={`Complete ${t.title}`} checked={t.done} onChange={() => update(d => ({ ...d, tasks: d.tasks.map(x => (x.id === t.id ? { ...x, done: !x.done } : x)) }))} />
          <span className={`flex-1 ${t.done ? 'done' : ''}`}>{t.title}</span>
          <button className="btn !py-1" aria-label={`Remove ${t.title}`} onClick={() => update(d => ({ ...d, tasks: d.tasks.filter(x => x.id !== t.id) }))}>✕</button>
        </div>)}</div>
        <form className="flex gap-2 mt-2" onSubmit={e => {
          e.preventDefault();
          if (!title.trim()) return;
          update(d => ({ ...d, tasks: [...d.tasks, { id: uid(), title: title.trim(), date: picked, block: 'Unscheduled', priority: 'Medium', done: false, top: false, goalId: '' }] })); setTitle('');
        }}><input className="field flex-1" aria-label="New task" placeholder="Add a task for this day" value={title} onChange={e => setTitle(e.target.value)} /><button className="btn primary">Add</button></form>
      </section>
    </div>
  );
}
