import { useState } from 'react';
const icons = ['🌙', '🌸', '🪐', '🐱', '🌿', '⭐'];
const deal = () => [...icons, ...icons].map(v => ({ v, k: Math.random() })).sort((a, b) => a.k - b.k).map(x => x.v);

const mix = () => Array.from({ length: 16 }, (_, i) => ({ n: i + 1, k: Math.random() })).sort((a, b) => a.k - b.k).map(x => x.n);

export default function Games() {
  const [numbers, setNumbers] = useState(mix);
  const [next, setNext] = useState(1);
  const [cards, setCards] = useState(deal);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const flip = (i: number) => {
    if (open.length === 2 || open.includes(i) || found.includes(cards[i])) return;
    const next = [...open, i];
    setOpen(next);
    if (next.length < 2) return;
    if (cards[next[0]] === cards[next[1]]) { setFound(f => [...f, cards[i]]); setOpen([]); }
    else setTimeout(() => setOpen([]), 800);
  };
  return (
    <>
      <section className="card text-center">
        <h2 className="font-bold text-lg">Number trail</h2>
        <p className="text-sm mb-3">Tap the numbers in order, from 1 to 16. No rush.</p>
        <div className="grid grid-cols-4 gap-2 max-w-72 mx-auto">{numbers.map(n => (
          <button key={n} disabled={n < next} onClick={() => n === next && setNext(n + 1)} className={`aspect-square rounded-xl text-xl cursor-pointer ${n < next ? 'bg-emerald-500/40' : 'bg-indigo-500/30'}`}>{n}</button>
        ))}</div>
        <p role="status">{next > 16 ? 'All done. Well done.' : `Find number ${next}`}</p>
        <button className="btn mt-2" onClick={() => { setNumbers(mix()); setNext(1); }}>Start again</button>
      </section>
      <section className="card text-center">
        <h2 className="font-bold text-lg">Memory garden</h2>
        <p className="text-sm mb-3">Turn over two cards to find matching pairs.</p>
        <div className="grid grid-cols-4 gap-2 max-w-72 mx-auto">{cards.map((v, i) => {
          const show = open.includes(i) || found.includes(v);
          return <button key={i} aria-label={show ? v : `Hidden card ${i + 1}`} onClick={() => flip(i)} className="aspect-square rounded-xl bg-indigo-500/30 text-3xl cursor-pointer">{show ? v : ''}</button>;
        })}</div>
        <p role="status">{found.length === icons.length ? 'All pairs found. Nicely done.' : `${found.length} of ${icons.length} pairs`}</p>
        <button className="btn mt-2" onClick={() => { setCards(deal()); setOpen([]); setFound([]); }}>Shuffle</button>
      </section>
    </>
  );
}
