import { petState } from '@/lib/pets';
import { dayKey } from '@/lib/storage';
import type { ViewProps } from '@/types/planner';
const GOAL = 3;

export default function HatchCard({ data, update }: ViewProps) {
  const { keys, days } = data.rewards ?? { keys: [], days: {} };
  const p = petState(data.rewards);
  const today = days[dayKey()] ?? 0;
  let streak = 0;
  for (let i = today ? 0 : -1; days[dayKey(i)]; i--) streak++;
  const badges: [string, string, boolean][] = [
    ['🌱', 'First finish', keys.length >= 1], ['🎯', 'Daily mission', Object.values(days).some(n => n >= GOAL)],
    ['🔥', '3-day streak', streak >= 3], ['🏆', '50 finished', keys.length >= 50],
  ];
  const exam = data.exam;
  const left = exam?.date ? Math.round((Date.parse(exam.date) - Date.parse(dayKey())) / 86400000) : null;
  const setExam = (p: { title?: string; date?: string }) => update(d => ({ ...d, exam: { title: d.exam?.title ?? '', date: d.exam?.date ?? '', ...p } }));
  return (
    <section className="grid gap-3 md:grid-cols-3">
      <div className="card flex items-center gap-4">
        <span className="text-6xl" aria-hidden>{p.pet}</span>
        <div className="flex-1"><b>{p.title}</b>
          <progress className="w-full accent-violet-500" value={p.inCycle - p.from} max={p.to - p.from} aria-label="Growth" />
          <small>{p.to - p.inCycle} XP to the next stage. Up to 50 a day.</small>
        </div>
      </div>
      <div className="card">
        <b>🔥 {streak}-day streak</b>
        <p>Today’s mission: finish {GOAL} things ({Math.min(today, GOAL)}/{GOAL}) {today >= GOAL && '✅'}</p>
        <p className="text-2xl mt-1">{badges.map(([icon, label, got]) => <span key={label} title={label} aria-label={`${label}${got ? '' : ' (locked)'}`} className={`mr-2 ${got ? '' : 'grayscale opacity-30'}`}>{icon}</span>)}</p>
      </div>
      <div className="card space-y-1">
        <b>📚 {left === null ? 'Exam countdown' : left > 0 ? `${left} days to go` : left === 0 ? 'It’s today. You’ve got this!' : 'Exam date passed'}</b>
        <input className="field w-full" aria-label="Exam name" placeholder="Exam name" value={exam?.title ?? ''} onChange={e => setExam({ title: e.target.value })} />
        <input className="field w-full" type="date" aria-label="Exam date" value={exam?.date ?? ''} onChange={e => setExam({ date: e.target.value })} />
      </div>
    </section>
  );
}
