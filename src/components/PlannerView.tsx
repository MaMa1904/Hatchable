'use client';
import { useState } from 'react';
import { dayKey, uid } from '@/lib/storage';
import type { Block, Priority, Task, ViewProps } from '@/types/planner';
const blocks: Block[] = ['Morning', 'Afternoon', 'Evening', 'Unscheduled'];
const priorities: Priority[] = ['High', 'Medium', 'Low'];
const tone: Record<Priority, string> = { High: 'text-rose-800 dark:text-rose-300', Medium: 'text-amber-900 dark:text-amber-300', Low: 'text-emerald-900 dark:text-emerald-300' };

export default function PlannerView({ data, update }: ViewProps) {
  const [view, setView] = useState<'Today' | 'Tomorrow' | 'Upcoming'>('Tomorrow');
  const [later, setLater] = useState(dayKey(2));
  const [title, setTitle] = useState('');
  const [block, setBlock] = useState<Block>('Morning');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [drag, setDrag] = useState('');
  const date = view === 'Today' ? dayKey() : view === 'Tomorrow' ? dayKey(1) : later;
  const list = data.tasks.filter(t => t.date === date);
  const top = list.filter(t => t.top);
  const unfinished = data.tasks.filter(t => t.date === dayKey() && !t.done).length;

  const patch = (id: string, p: Partial<Task>) => update(d => ({ ...d, tasks: d.tasks.map(t => (t.id === id ? { ...t, ...p } : t)) }));
  const move = (from: string, to: string) => update(d => {
    const tasks = [...d.tasks];
    const a = tasks.findIndex(t => t.id === from), b = tasks.findIndex(t => t.id === to);
    if (a < 0 || b < 0 || a === b) return d;
    const target = tasks[b];
    const [item] = tasks.splice(a, 1);
    tasks.splice(b, 0, { ...item, block: target.block });
    return { ...d, tasks };
  });
  const rollover = () => update(d => {
    const next = dayKey(1);
    let slots = 3 - d.tasks.filter(t => t.date === next && t.top).length;
    return { ...d, tasks: d.tasks.map(t => {
      if (t.date !== dayKey() || t.done) return t;
      const keep = t.top && slots > 0;
      if (keep) slots--;
      return { ...t, date: next, top: keep };
    }) };
  });
  const add = () => {
    if (!title.trim()) return;
    update(d => ({ ...d, tasks: [...d.tasks, { id: uid(), title: title.trim(), date, block, priority, done: false, top: false, goalId: '' }] }));
    setTitle('');
  };

  const row = (t: Task, group: Task[], i: number) => (
    <li key={t.id} draggable onDragStart={() => setDrag(t.id)} onDragOver={e => e.preventDefault()} onDrop={() => move(drag, t.id)} className="enter tile flex flex-wrap items-center gap-2">
      <input type="checkbox" checked={t.done} aria-label={`Complete ${t.title}`} onChange={e => patch(t.id, { done: e.target.checked })} />
      <input className={`flex-1 min-w-40 bg-transparent px-1 ${t.done ? 'done' : ''}`} aria-label="Task title" defaultValue={t.title} key={t.title}
        onBlur={e => e.target.value.trim() ? patch(t.id, { title: e.target.value.trim() }) : (e.target.value = t.title)}
        onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} />
      <select className={`field font-semibold ${tone[t.priority]}`} aria-label="Priority" value={t.priority} onChange={e => patch(t.id, { priority: e.target.value as Priority })}>{priorities.map(p => <option key={p}>{p}</option>)}</select>
      <select className="field" aria-label="Time block" value={t.block} onChange={e => patch(t.id, { block: e.target.value as Block })}>{blocks.map(b => <option key={b}>{b}</option>)}</select>
      <select className="field max-w-36" aria-label="Linked goal" value={t.goalId} onChange={e => patch(t.id, { goalId: e.target.value })}>
        <option value="">No goal</option>{data.goals.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
      </select>
      <button className="btn" aria-pressed={t.top} title={t.top ? 'Remove from Top 3' : 'Add to Top 3'} disabled={!t.top && top.length >= 3} onClick={() => patch(t.id, { top: !t.top })}>{t.top ? '★' : '☆'}</button>
      <button className="btn" aria-label="Move up" disabled={i === 0} onClick={() => move(t.id, group[i - 1].id)}>↑</button>
      <button className="btn" aria-label="Move down" disabled={i === group.length - 1} onClick={() => move(t.id, group[i + 1].id)}>↓</button>
      <button className="btn" aria-label="Delete task" onClick={() => update(d => ({ ...d, tasks: d.tasks.filter(x => x.id !== t.id) }))}>✕</button>
    </li>
  );

  return (
    <div className="space-y-4 enter">
      <header className="card">
        <h1 className="text-2xl font-bold">{new Date(date + 'T12:00').toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</h1>
        <div className="mt-3 flex flex-wrap gap-2">
          {(['Today', 'Tomorrow', 'Upcoming'] as const).map(v => <button key={v} className={`btn ${view === v ? 'primary' : ''}`} onClick={() => setView(v)}>{v}</button>)}
          {view === 'Upcoming' && <input type="date" className="field" aria-label="Upcoming date" min={dayKey(2)} value={later} onChange={e => e.target.value && setLater(e.target.value)} />}
          <button className="btn ml-auto" disabled={!unfinished} onClick={rollover}>Move unfinished from today ({unfinished})</button>
        </div>
      </header>
      <section className="card !border-amber-500/60">
        <h2 className="font-bold text-lg">⭐ Top 3 priorities ({top.length}/3)</h2>
        {!top.length && <p className="text-sm">Add tasks below, then press ☆ on the ones you must do.</p>}
        <ol className="list-decimal pl-5">{top.map(t => <li key={t.id} className="py-1"><label className="flex gap-2"><input type="checkbox" checked={t.done} onChange={e => patch(t.id, { done: e.target.checked })} /><span className={t.done ? 'done' : ''}>{t.title}</span></label></li>)}</ol>
      </section>
      <form className="card flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); add(); }}>
        <input className="field flex-1 basis-52" placeholder="What needs doing?" aria-label="New task" value={title} onChange={e => setTitle(e.target.value)} />
        <select className="field" aria-label="New task block" value={block} onChange={e => setBlock(e.target.value as Block)}>{blocks.map(b => <option key={b}>{b}</option>)}</select>
        <select className="field" aria-label="New task priority" value={priority} onChange={e => setPriority(e.target.value as Priority)}>{priorities.map(p => <option key={p}>{p}</option>)}</select>
        <button className="btn primary">Add task</button>
      </form>
      <div className="grid lg:grid-cols-2 gap-4">
      {blocks.map(b => {
        const group = list.filter(t => t.block === b);
        return <section key={b} className="card"><h2 className="font-semibold">{b}</h2>
          {group.length ? <ul className="space-y-2 mt-2">{group.map((t, i) => row(t, group, i))}</ul> : <p className="text-sm">Nothing planned yet.</p>}</section>;
      })}
      </div>
    </div>
  );
}
