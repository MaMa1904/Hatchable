import type { PlannerData, Task, Goal, Milestone, Reminder } from '@/types/planner';
const KEY = 'tomorrow-planner';
export const empty = (): PlannerData => ({ version: 1, tasks: [], goals: [], reminders: [], notes: { gratitude: '', dump: '' }, theme: 'auto' });
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const dayKey = (offset = 0, from = new Date()) => {
  const d = new Date(from); d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null;
const has = (v: unknown, strings: string[], bools: string[] = []): v is Obj =>
  isObj(v) && strings.every(k => typeof v[k] === 'string') && bools.every(k => typeof v[k] === 'boolean');
const isTask = (v: unknown): v is Task => has(v, ['id', 'title', 'date', 'block', 'priority', 'goalId'], ['done', 'top']);
const isReminder = (v: unknown): v is Reminder => has(v, ['id', 'title', 'due', 'repeat'], ['done', 'notified']);
const isGoal = (v: unknown): v is Goal => has(v, ['id', 'title', 'period']) && Array.isArray(v.milestones) && v.milestones.every(m => has(m, ['id', 'title'], ['done']));

/** Parses saved or imported JSON. Throws if it is not a planner backup. */
export function parse(raw: string): PlannerData {
  const v: unknown = JSON.parse(raw);
  if (!isObj(v) || v.version !== 1) throw new Error('Not a planner backup');
  const { tasks, goals, reminders, notes, theme, quick, name, textSize, font, exam, rewards } = v;
  if (!Array.isArray(tasks) || !tasks.every(isTask) || !Array.isArray(goals) || !goals.every(isGoal) ||
      !Array.isArray(reminders) || !reminders.every(isReminder) || !has(notes, ['gratitude', 'dump']))
    throw new Error('Backup is damaged');
  return { version: 1,
    textSize: typeof textSize === 'number' ? textSize : 16,
    font: typeof font === 'string' ? font : 'Rounded',
    exam: has(exam, ['title', 'date']) ? { title: String(exam.title), date: String(exam.date) } : undefined,
    rewards: isObj(rewards) && Array.isArray(rewards.keys) && isObj(rewards.days)
      ? { keys: rewards.keys.map(String), days: Object.fromEntries(Object.entries(rewards.days).map(([k, n]) => [k, Number(n) || 0])) } : undefined,
    name: typeof name === 'string' ? name : '', quick: Array.isArray(quick) ? quick.filter((q): q is Milestone => has(q, ['id', 'title'], ['done'])) : [], tasks, goals, reminders, notes: { gratitude: String(notes.gratitude), dump: String(notes.dump) },
    theme: theme === 'day' || theme === 'night' ? theme : 'auto' };
}
export function load(): PlannerData {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
    return raw ? parse(raw) : empty();
  } catch {
    try { if (raw) localStorage.setItem(KEY + '-damaged', raw); } catch {}
    return empty();
  }
}
export function save(d: PlannerData): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch { return false; }
}
