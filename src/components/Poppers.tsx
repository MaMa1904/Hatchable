import { useEffect, useRef, useState } from 'react';
import type { PlannerData } from '@/types/planner';

function finished(d: PlannerData) {
  return [
    ...[...d.tasks, ...(d.quick ?? []), ...d.goals.flatMap(g => g.milestones)].map(x => [x.id, x.done ? '1' : ''] as const),
    ...d.reminders.map(r => [r.id, r.repeat === 'none' ? (r.done ? '1' : '') : r.due] as const),
  ];
}

const colors = ['#f472b6', '#facc15', '#34d399', '#60a5fa', '#a78bfa', '#fb923c'];
const SECONDS = 10;

/** Two cannons in the bottom corners, then a gentle rain of confetti, above all content. */
function Celebration() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const w = (canvas.width = window.innerWidth), h = (canvas.height = window.innerHeight);
    const bits = Array.from({ length: 260 }, (_, i) => {
      const cannon = i < 180, left = i % 2 === 0;
      const up = Math.sqrt(2 * 0.25 * h * (0.45 + Math.random() * 0.5));
      return {
        x: cannon ? (left ? 0 : w) : Math.random() * w, y: cannon ? h : -20 - Math.random() * h,
        vx: cannon ? (left ? 1 : -1) * Math.random() * (w / 110) : Math.random() * 2 - 1, vy: cannon ? -up : 2,
        delay: cannon ? (i % 3) * 700 : 1500 + Math.random() * 3000,
        spin: Math.random() * 6, size: 7 + Math.random() * 8, color: colors[i % colors.length],
        emoji: i % 12 === 0 ? (i % 24 ? '🎉' : '🎊') : '',
      };
    });
    const start = performance.now();
    let last = start, frame = 0;
    const draw = (now: number) => {
      const step = Math.min((now - last) / 16.7, 3), age = now - start;
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const b of bits) {
        if (age < b.delay) continue;
        b.vy = Math.min(b.vy + 0.25 * step, 2.5 + b.size / 8);
        b.vx *= 0.985;
        b.x += (b.vx + Math.sin(age / 300 + b.spin)) * step;
        b.y += b.vy * step;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(Math.sin(age / 400 + b.spin));
        if (b.emoji) { ctx.font = `${b.size * 3}px sans-serif`; ctx.fillText(b.emoji, 0, 0); }
        else { ctx.fillStyle = b.color; ctx.fillRect(-b.size / 2, -b.size / 4, b.size * Math.abs(Math.cos(age / 150 + b.spin)) + 1, b.size / 2); }
        ctx.restore();
      }
      if (age < SECONDS * 1000) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div className="celebrate">
      <canvas ref={ref} aria-hidden className="size-full" />
      <p role="status" className="cheer">🎉 Nice work! 🎊</p>
    </div>
  );
}

/** Celebrates whenever any item changes from unfinished to finished. */
export default function Poppers({ data, onFinish }: { data: PlannerData | null; onFinish: (keys: string[]) => void }) {
  const before = useRef<Map<string, string> | null>(null);
  const [burst, setBurst] = useState(0);
  useEffect(() => {
    if (!data) return;
    const now = finished(data), old = before.current;
    before.current = new Map(now);
    const keys = old ? now.filter(([id, v]) => { const was = old.get(id); return was !== undefined && v > was; }).map(([id, v]) => (v === '1' ? id : `${id}@${v}`)) : [];
    if (!keys.length) return;
    setBurst(n => n + 1);
    onFinish(keys);
  }, [data]);
  useEffect(() => {
    if (!burst) return;
    const t = setTimeout(() => setBurst(0), SECONDS * 1000);
    return () => clearTimeout(t);
  }, [burst]);
  return burst ? <Celebration key={burst} /> : null;
}
