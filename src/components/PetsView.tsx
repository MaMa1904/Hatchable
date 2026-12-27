import { FULL, petState } from '@/lib/pets';
import type { ViewProps } from '@/types/planner';

export default function PetsView({ data }: ViewProps) {
  const p = petState(data.rewards);
  return (
    <div className="space-y-4 enter">
      <section className="card text-center space-y-2">
        <h1 className="text-2xl">Your pet</h1>
        <p className="text-8xl py-3" aria-hidden>{p.pet}</p>
        <b>{p.title}</b>
        <progress className="w-full max-w-md mx-auto block accent-violet-500" value={p.inCycle - p.from} max={p.to - p.from} aria-label="Growth" />
        <p>{p.to - p.inCycle} XP until {p.to === FULL ? 'it joins your shelf and a new egg appears' : p.level === 0 ? 'it hatches' : 'it grows'}.</p>
        <p className="text-sm">Each finished item gives 10 XP, up to 50 a day. Your pet waits for you if you miss a day.</p>
      </section>
      <section className="card">
        <h2 className="text-lg mb-3">Collection shelf ({p.completed})</h2>
        {!p.completed && <p className="text-sm">Raise your first pet to {FULL} XP to place it here.</p>}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {p.shelf.map((f, i) => (
            <div key={i} className="tile text-center">
              <p className="text-5xl" aria-hidden>{f[3][0]}</p>
              <p>{f[3][1]}</p>
              <p className="text-sm" aria-hidden>{f.slice(0, 3).map(x => x[0]).join(' ')}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
