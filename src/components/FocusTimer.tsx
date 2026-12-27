import { useEffect, useRef, useState } from 'react';
import type { Task } from '@/types/planner';
type PipApi = { requestWindow: (o: { width: number; height: number }) => Promise<Window> };

export function useTimer(tasks: Task[]) {
  const [minutes, setMinutes] = useState(25);
  const [left, setLeft] = useState(1500);
  const [end, setEnd] = useState(0);
  const [sessions, setSessions] = useState(0);
  const pip = useRef<Window | null>(null);
  const time = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  useEffect(() => {
    if (!end) return;
    const i = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(s);
      if (s) return;
      clearInterval(i); setEnd(0); setSessions(n => n + 1);
      try { new Notification('Focus session complete. Take a break.'); } catch {}
    }, 500);
    return () => clearInterval(i);
  }, [end]);
  useEffect(() => {
    document.title = end ? `${time} · Hatchable` : 'Hatchable';
    const w = pip.current;
    if (w && !w.closed) w.document.body.innerText = [time, ...tasks.filter(t => !t.done).slice(0, 3).map(t => '• ' + t.title)].join('\n');
  });
  const float = async () => {
    const api = (window as Window & { documentPictureInPicture?: PipApi }).documentPictureInPicture;
    if (!api) return alert('This browser can’t open a floating window. Try Chrome or Edge on a computer.');
    try {
      const w = await api.requestWindow({ width: 280, height: 180 });
      w.document.body.style.cssText = 'background:#0d0f3a;color:#fff;font:18px system-ui;text-align:center;padding:16px';
      pip.current = w; setLeft(v => v); setSessions(n => n);
      w.document.body.innerText = time;
    } catch { alert('The floating window couldn’t be opened.'); }
  };
  const pick = (m: number) => { setEnd(0); setMinutes(m); setLeft(m * 60); };
  const toggle = () => { if (end) return setEnd(0); const s = left || minutes * 60; setLeft(s); setEnd(Date.now() + s * 1000); };
  return { time, minutes, running: !!end, sessions, pick, toggle, float };
}

export default function FocusTimer({ timer, big = false }: { timer: ReturnType<typeof useTimer>; big?: boolean }) {
  const { time, minutes, running, sessions, pick, toggle, float } = timer;
  return (
    <div className="text-center space-y-4">
      <p className={`tabular-nums ${big ? 'text-8xl py-6' : 'text-5xl'}`}>{time}</p>
      <div className="flex flex-wrap justify-center gap-2 text-sm">{[5, 15, 25, 45].map(m => <button key={m} className={`btn !py-0.5 ${m === minutes ? 'primary' : ''}`} onClick={() => pick(m)}>{m} min</button>)}</div>
      <div className="flex flex-wrap justify-center gap-2">
        <button className="rounded-full px-10 py-2 text-white bg-gradient-to-r from-violet-600 to-blue-600 cursor-pointer" onClick={toggle}>{running ? '❚❚ Pause' : '▶ Start'}</button>
        <button className="btn" onClick={() => pick(minutes)}>Reset</button>
        <button className="btn" onClick={float}>⧉ Float</button>
      </div>
      <p className="text-xs">Sessions finished: {sessions}</p>
    </div>
  );
}
