'use client';
import { useState } from 'react';
import { uid } from '@/lib/storage';
import type { Goal, ViewProps } from '@/types/planner';

export default function GoalsView({ data, update }: ViewProps) {
  const [title, setTitle] = useState('');
  const [period, setPeriod] = useState<Goal['period']>('weekly');
  const edit = (id: string, fn: (g: Goal) => Goal) => update(d => ({ ...d, goals: d.goals.map(g => (g.id === id ? fn(g) : g)) }));
  return (
    <div className="space-y-4 enter">
      <form className="card flex flex-wrap gap-2" onSubmit={e => {
        e.preventDefault();
        if (!title.trim()) return;
        update(d => ({ ...d, goals: [...d.goals, { id: uid(), title: title.trim(), period, milestones: [] }] })); setTitle('');
      }}>
        <h1 className="w-full text-2xl font-bold">Goals & milestones</h1>
        <input className="field flex-1" placeholder="New goal" aria-label="New goal" value={title} onChange={e => setTitle(e.target.value)} />
        <select className="field" aria-label="Period" value={period} onChange={e => setPeriod(e.target.value as Goal['period'])}><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select>
        <button className="btn primary">Add goal</button>
      </form>
      {data.goals.map(g => {
        const linked = data.tasks.filter(t => t.goalId === g.id);
        const all = [...linked, ...g.milestones];
        const pct = all.length ? Math.round(all.filter(x => x.done).length / all.length * 100) : 0;
        return (
          <section key={g.id} className="card space-y-2">
            <div className="flex justify-between gap-2"><h2 className="font-bold">{g.title} <small className="font-normal capitalize">({g.period})</small></h2>
              <button className="btn" onClick={() => confirm('Delete this goal?') && update(d => ({ ...d, goals: d.goals.filter(x => x.id !== g.id), tasks: d.tasks.map(t => (t.goalId === g.id ? { ...t, goalId: '' } : t)) }))}>Delete</button></div>
            <progress className="w-full accent-indigo-600" max={100} value={pct} aria-label={`${g.title} progress`} />
            <p className="text-sm">{pct}% done, {linked.length} linked tasks</p>
            {g.milestones.map(m => <label key={m.id} className="flex gap-2"><input type="checkbox" checked={m.done} onChange={() => edit(g.id, x => ({ ...x, milestones: x.milestones.map(y => (y.id === m.id ? { ...y, done: !y.done } : y)) }))} /><span className={m.done ? 'done' : ''}>{m.title}</span></label>)}
            <input className="field w-full" placeholder="Add a milestone and press Enter" aria-label="New milestone" onKeyDown={e => {
              const input = e.currentTarget, value = input.value.trim();
              if (e.key !== 'Enter' || !value) return;
              edit(g.id, x => ({ ...x, milestones: [...x.milestones, { id: uid(), title: value, done: false }] })); input.value = '';
            }} />
          </section>
        );
      })}
    </div>
  );
}
