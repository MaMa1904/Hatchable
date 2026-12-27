import type { Rewards } from '@/types/planner';

const DAILY_CAP = 5; // only the first 5 finishes a day earn XP
export const FULL = 3000; // XP needed to complete one pet
const steps = [0, 100, 400, 1200, FULL];
/** Each egg holds a different family: hatchling, young, grown, legend. */
export const families: [string, string][][] = [
  [['🐣', 'Hatchling'], ['🐥', 'Little chick'], ['🦉', 'Study owl'], ['🐉', 'Scholar dragon']],
  [['🐾', 'Tiny paws'], ['🐱', 'Curious kitten'], ['🐈', 'Library cat'], ['🦁', 'Wise lion']],
  [['🫧', 'Little bubbles'], ['🐠', 'Reef fish'], ['🐬', 'Clever dolphin'], ['🐋', 'Deep-sea whale']],
  [['✨', 'Stardust'], ['☄️', 'Young comet'], ['👾', 'Space friend'], ['🦄', 'Cosmic unicorn']],
];

export function petState(rewards?: Rewards) {
  const xp = Object.values(rewards?.days ?? {}).reduce((sum, n) => sum + Math.min(n, DAILY_CAP) * 10, 0);
  const completed = Math.floor(xp / FULL);
  const inCycle = xp % FULL;
  const level = steps.filter(s => inCycle >= s).length - 1;
  const family = families[completed % families.length];
  const [pet, title] = level === 0 ? ['🥚', 'Mystery egg'] : family[level - 1];
  return {
    xp, inCycle, level, completed, pet, title,
    from: steps[level], to: steps[level + 1],
    shelf: Array.from({ length: completed }, (_, i) => families[i % families.length]),
  };
}
