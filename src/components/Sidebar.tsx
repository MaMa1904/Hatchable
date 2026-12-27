'use client';
import { useState } from 'react';
import Art from '@/components/Art';
import { dayKey } from '@/lib/storage';
import type { Tab, ViewProps } from '@/types/planner';
const tabs: [string, Tab, string, string][] = [
  ['Home', 'home', '', 'M3 11l9-8 9 8v10h-6v-6H9v6H3z'], ['Tasks', 'planner', '', 'M4 4h16v16H4zM8 12l3 3 5-6'],
  ['Calendar', 'calendar', '', 'M4 5h16v16H4zM4 10h16M8 2v5M16 2v5'], ['Notes', 'notes', '', 'M5 3h10l4 4v14H5zM8 11h8M8 15h8'],
  ['Focus Timer', 'timer', '', 'M12 5a8 8 0 1 0 .1 0M12 9v4M9 2h6'], ['Goals', 'goals', '', 'M12 3a9 9 0 1 0 9 9M12 8a4 4 0 1 0 4 4M12 12l8-8'],
  ['Pets', 'pets', '', 'M12 3c4 0 7 6 7 11a7 7 0 0 1-14 0c0-5 3-11 7-11zM8 12l2 2 2-2 2 2 2-2'],
  ['Calm Corner', 'calm', '', 'M12 5q5 6 0 14q-5-8 0-14M3 10q8 0 9 9q-8 1-9-9M21 10q-8 0-9 9q8 1 9-9'], ['Reminders', 'reminders', '', 'M6 17V10a6 6 0 0 1 12 0v7l2 1H4zM10 21h4'],
];

export default function Sidebar({ data, update, tab, setTab, now }: ViewProps & { tab: Tab; setTab: (t: Tab) => void; now: Date }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('Home');
  const [settings, setSettings] = useState(false);
  const current = tabs.find(t => t[0] === active && t[1] === tab)?.[0] ?? tabs.find(t => t[1] === tab && !t[2])?.[0];
  const count = data.reminders.filter(r => !r.done && r.due.slice(0, 10) <= dayKey(0, now)).length
    + data.tasks.filter(t => !t.done && t.date < dayKey(0, now)).length;
  return (
    <aside className="card !rounded-none md:w-64 md:shrink-0 md:h-full flex flex-col overflow-hidden">
      <div className="flex justify-between items-center">
        <strong className="text-2xl font-normal">🌱 Hatchable</strong>
        <button className="btn md:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
      </div>
      <div className={`${open ? 'block' : 'hidden'} md:block mt-3 space-y-0.5`}>
        {tabs.map(([label, id, anchor, icon]) => (
          <button key={label} aria-current={current === label} className={`btn w-full !py-1.5 !border-transparent text-left !text-base flex items-center gap-4 ${current === label ? 'primary' : ''}`} onClick={() => {
            setTab(id); setActive(label); setOpen(false);
            setTimeout(() => (anchor ? document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) : undefined), 50);
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d={icon} /></svg>
            <span className="flex-1">{label}</span>{id === 'reminders' && count > 0 && <span className="rounded-full bg-rose-700 text-white px-2 text-xs">{count}</span>}
          </button>
        ))}
        <button className={`btn w-full !py-1.5 !border-transparent !text-base text-left ${tab === 'settings' ? 'primary' : ''}`} onClick={() => { setTab('settings'); setOpen(false); }}>⚙︎&emsp;Settings</button>
      </div>
      <div className="hidden md:block flex-1 min-h-0 mt-2 -mx-4 -mb-4"><Art name="cat" className="size-full object-cover [object-position:50%_85%] [mask-image:linear-gradient(transparent,black_8%)]" /></div>
    </aside>
  );
}
