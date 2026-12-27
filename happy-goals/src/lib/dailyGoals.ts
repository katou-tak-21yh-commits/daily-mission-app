import { GOALS } from '../data/goals';
import { Goal, GoalCategory } from '../types';

export function getDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function hash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

/** 観察・行動・ユーモアから1つずつ、日付ごとに固定で選ぶ */
export function getTodayGoals(dateKey = getDateKey()): Goal[] {
  const categories: GoalCategory[] = ['observe', 'action', 'humor'];
  return categories.map((c) => {
    const pool = GOALS.filter((g) => g.category === c);
    return pool[hash(dateKey + c) % pool.length];
  });
}