import { useRef, useState, type PointerEvent } from 'react';
const inks = ['#a78bfa', '#38bdf8', '#f472b6', '#fbbf24', '#34d399'];

export default function LightDoodle() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ink, setInk] = useState(inks[0]);
  const last = useRef<[number, number] | null>(null);
  const point = (e: PointerEvent<HTMLCanvasElement>): [number, number] => {
    const box = e.currentTarget.getBoundingClientRect();
    return [(e.clientX - box.left) * (600 / box.width), (e.clientY - box.top) * (400 / box.height)];
  };
  const draw = (e: PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx || !last.current) return;
    const next = point(e);
    Object.assign(ctx, { strokeStyle: ink, shadowColor: ink, shadowBlur: 14, lineWidth: 5, lineCap: 'round' });
    ctx.beginPath(); ctx.moveTo(...last.current); ctx.lineTo(...next); ctx.stroke();
    last.current = next;
  };
  return (
    <section className="card text-center md:col-span-2">
      <h2 className="font-bold text-lg">Draw with light</h2>
      <p className="text-sm mb-3">Drag your finger or mouse to draw slow, glowing lines.</p>
      <canvas ref={canvas} width={600} height={400} aria-label="Drawing area" className="w-full max-w-2xl mx-auto rounded-xl bg-slate-950 touch-none cursor-crosshair"
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); last.current = point(e); }} onPointerMove={draw} onPointerUp={() => { last.current = null; }} onPointerCancel={() => { last.current = null; }} />
      <div className="flex justify-center gap-3 mt-3 items-center">
        {inks.map(c => <button key={c} aria-label={`Colour ${c}`} aria-pressed={ink === c} onClick={() => setInk(c)} className={`size-8 rounded-full cursor-pointer ${ink === c ? 'ring-2 ring-offset-2 ring-indigo-500' : ''}`} style={{ background: c }} />)}
        <button className="btn" onClick={() => canvas.current?.getContext('2d')?.clearRect(0, 0, 600, 400)}>Clear</button>
      </div>
    </section>
  );
}
