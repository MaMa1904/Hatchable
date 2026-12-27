'use client';
import { useEffect, useState } from 'react';
import CalmMusic from '@/components/CalmMusic';
import LightDoodle from '@/components/LightDoodle';
import Games from '@/components/Games';
import type { Notes, ViewProps } from '@/types/planner';
const patterns: Record<string, [string, number][]> = {
  'Box breathing': [['Breathe in', 4], ['Hold', 4], ['Breathe out', 4], ['Hold', 4]],
  '4-7-8': [['Breathe in', 4], ['Hold', 7], ['Breathe out', 8]],
};
function useElapsed(running: boolean) {
  const [ms, setMs] = useState(0);
  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const t = setInterval(() => { const n = Date.now(), diff = n - last; last = n; setMs(v => v + diff); }, 200);
    return () => clearInterval(t);
  }, [running]);
  return [ms, () => setMs(0)] as const;
}

export default function CalmCorner({ data, update }: ViewProps) {
  const [name, setName] = useState('Box breathing');
  const [breathing, setBreathing] = useState(false);
  const [bMs, resetB] = useElapsed(breathing);
  const steps = patterns[name];
  let at = (bMs / 1000) % steps.reduce((s, [, n]) => s + n, 0), i = 0;
  while (at >= steps[i][1]) at -= steps[i++][1];
  const [phase, seconds] = steps[i];
  const scale = !breathing ? 0.7 : phase === 'Breathe in' ? 1 : phase === 'Breathe out' ? 0.6 : i === 1 ? 1 : 0.6;
  return (
    <div className="grid gap-4 md:grid-cols-2 enter">
      <section className="card text-center space-y-3">
        <h2 className="font-bold text-lg">Breathe</h2>
        <CalmMusic />
        <select className="field" aria-label="Pattern" value={name} onChange={e => { setName(e.target.value); resetB(); }}>{Object.keys(patterns).map(p => <option key={p}>{p}</option>)}</select>
        <div className="mx-auto size-40 rounded-full bg-indigo-400/50 grid place-items-center" style={{ transform: `scale(${scale})`, transition: `transform ${breathing ? seconds : 0.5}s linear` }} />
        <p aria-live="polite" className="text-lg">{breathing ? `${phase} · ${Math.ceil(seconds - at)}` : 'Ready when you are'}</p>
        <button className="btn primary" onClick={() => { if (breathing) resetB(); setBreathing(!breathing); }}>{breathing ? 'Stop' : 'Start breathing'}</button>
      </section>
      <Games />
      <LightDoodle />
      {([['gratitude', 'Grateful for'], ['dump', 'Brain dump']] as [keyof Notes, string][]).map(([k, label]) => (
        <label key={k} className="card font-bold">{label}
          <textarea className="field w-full h-40 mt-2 font-normal" placeholder="Saves as you type" value={data.notes[k]} onChange={e => { const value = e.target.value; update(d => ({ ...d, notes: { ...d.notes, [k]: value } })); }} />
        </label>
      ))}
    </div>
  );
}
