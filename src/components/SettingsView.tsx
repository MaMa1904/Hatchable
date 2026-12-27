import { useState, type ChangeEvent } from 'react';
import { dayKey, empty, parse } from '@/lib/storage';
import type { ViewProps } from '@/types/planner';

export default function SettingsView({ data, update }: ViewProps) {
  const [note, setNote] = useState('');
  const exportData = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = `planner-${dayKey()}.json`; a.click(); URL.revokeObjectURL(a.href);
  };
  const importData = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target, file = input.files?.[0];
    if (!file) return;
    try {
      const next = parse(await file.text());
      if (confirm('Replace everything in the planner with this backup?')) update(() => next);
    } catch { alert('That file isn’t a valid planner backup.'); }
    input.value = '';
  };
  return (
    <div className="card space-y-5 enter">
      <h1 className="text-2xl">Settings</h1>
      <label className="block">Your name<input className="field block mt-1" value={data.name ?? ''} onChange={e => { const name = e.target.value; update(d => ({ ...d, name })); }} /></label>
      <label className="block">Text size<select className="field block mt-1" value={data.textSize ?? 16} onChange={e => { const textSize = Number(e.target.value); update(d => ({ ...d, textSize })); }}>
        <option value={14}>Small</option><option value={16}>Normal</option><option value={18}>Large</option><option value={20}>Extra large</option></select></label>
      <label className="block">Font<select className="field block mt-1" value={data.font ?? 'Rounded'} onChange={e => { const font = e.target.value; update(d => ({ ...d, font })); }}>
        {['Rounded', 'Clean', 'Book', 'Handwritten', 'Typewriter'].map(f => <option key={f}>{f}</option>)}</select></label>
      <div><p>Notifications work while the app is open.</p>
        <button className="btn" onClick={async () => setNote('Notification' in window ? `Permission: ${await Notification.requestPermission()}` : 'Not supported here.')}>Turn on notifications</button> {note}</div>
      <div><p>Back up your data, or move it to another device.</p><div className="flex gap-2">
        <button className="btn" onClick={exportData}>Export</button>
        <label className="btn">Import<input type="file" accept=".json" className="sr-only" onChange={importData} /></label></div></div>
      <div className="flex gap-2 flex-wrap">
        <button className="btn" onClick={() => confirm('Erase everything on this device?') && update(() => empty())}>Reset app</button>
      </div>
    </div>
  );
}
