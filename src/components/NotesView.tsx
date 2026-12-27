import { useState } from 'react';
import { uid } from '@/lib/storage';
import type { ViewProps } from '@/types/planner';

export default function NotesView({ data, update }: ViewProps) {
  const [title, setTitle] = useState('');
  return (
    <section className="card enter">
      <div className="flex justify-between"><h1 className="text-2xl">Quick Notes</h1><button className="btn" onClick={() => confirm('Clear all notes?') && update(d => ({ ...d, quick: [] }))}>Clear all</button></div>
      <form className="flex gap-2 my-3" onSubmit={e => {
        e.preventDefault();
        if (!title.trim()) return;
        update(d => ({ ...d, quick: [...(d.quick ?? []), { id: uid(), title: title.trim(), done: false }] })); setTitle('');
      }}><input className="field flex-1" aria-label="New note" placeholder="Write a note" value={title} onChange={e => setTitle(e.target.value)} /><button className="btn primary">Add</button></form>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{(data.quick ?? []).map(q => <div key={q.id} className="tile flex items-start gap-2 min-h-24">
        <input type="checkbox" aria-label={`Complete ${q.title}`} checked={q.done} onChange={() => update(d => ({ ...d, quick: d.quick?.map(x => (x.id === q.id ? { ...x, done: !x.done } : x)) }))} />
        <span className={`flex-1 ${q.done ? 'done' : ''}`}>{q.title}</span>
        <button className="btn" aria-label={`Delete ${q.title}`} onClick={() => update(d => ({ ...d, quick: d.quick?.filter(x => x.id !== q.id) }))}>✕</button>
      </div>)}</div>
    </section>
  );
}
