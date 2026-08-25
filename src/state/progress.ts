import { useSyncExternalStore } from 'react';
import type { Progress, LevelProgress, Lang } from '../types';
import { WORLDS, ALL_LEVELS } from '../curriculum/worlds';

const KEY = 'nuha.bakery.progress.v1';

const emptyLevel = (): LevelProgress => ({
  stars: 0, plays: 0, bestScore: 0, lastPlayed: 0, correct: 0, attempted: 0,
});

function defaults(): Progress {
  return {
    version: 1,
    childName: 'Nuha',
    lang: 'ms',
    bilingual: true,
    sound: true,
    voice: true,
    levels: {},
    rewards: [],
    totalStars: 0,
    activity: {},
  };
}

function load(): Progress {
  if (typeof localStorage === 'undefined') return defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const parsed = JSON.parse(raw) as Partial<Progress>;
    // merge over defaults so a new field never breaks an old save
    return { ...defaults(), ...parsed, levels: parsed.levels ?? {} };
  } catch {
    return defaults();
  }
}

let state: Progress = load();
const listeners = new Set<() => void>();

function commit(next: Progress) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ }
  listeners.forEach(fn => fn());
}

const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const snapshot = () => state;

/** Read progress reactively inside a component. */
export const useProgress = () => useSyncExternalStore(subscribe, snapshot, snapshot);

export const getProgress = () => state;

export function levelProgress(id: string): LevelProgress {
  return state.levels[id] ?? emptyLevel();
}

/* ============================================================
   Mastery rules

   Stars come from first-try accuracy, not from speed. There is
   no timer anywhere in this app: a five-year-old who is rushed
   guesses, and guessing teaches nothing.

   Finishing a step always earns at least one star. The gate to
   the next step is simply "you finished", so a child never gets
   stuck; the second and third stars are what invite a replay.
   ============================================================ */
export function starsFor(firstTryCorrect: number, total: number): 1 | 2 | 3 {
  const ratio = total > 0 ? firstTryCorrect / total : 0;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.7) return 2;
  return 1;
}

export function isLevelUnlocked(levelId: string): boolean {
  const i = ALL_LEVELS.findIndex(x => x.level.id === levelId);
  if (i <= 0) return true;
  const prev = ALL_LEVELS[i - 1].level.id;
  return levelProgress(prev).stars > 0;
}

export function isWorldUnlocked(worldId: string): boolean {
  const i = WORLDS.findIndex(w => w.id === worldId);
  if (i <= 0) return true;
  return WORLDS[i - 1].levels.every(l => levelProgress(l.id).stars > 0);
}

export function worldStars(worldId: string): number {
  const w = WORLDS.find(x => x.id === worldId);
  if (!w) return 0;
  return w.levels.reduce((n, l) => n + levelProgress(l.id).stars, 0);
}

export const worldComplete = (worldId: string) => {
  const w = WORLDS.find(x => x.id === worldId);
  return !!w && w.levels.every(l => levelProgress(l.id).stars > 0);
};

/** The step the child should tackle next — used by the big Play button. */
export function nextUpLevelId(): string {
  const unfinished = ALL_LEVELS.find(x => levelProgress(x.level.id).stars === 0);
  return (unfinished ?? ALL_LEVELS[ALL_LEVELS.length - 1]).level.id;
}

/* ============================================================
   Writes
   ============================================================ */
export function recordLevelRun(
  levelId: string,
  worldId: string,
  firstTryCorrect: number,
  total: number,
  minutes: number,
): { stars: 1 | 2 | 3; improved: boolean; worldJustCleared: boolean } {
  const prev = levelProgress(levelId);
  const stars = starsFor(firstTryCorrect, total);
  const score = total > 0 ? Math.round((firstTryCorrect / total) * 100) : 0;
  const wasWorldComplete = worldComplete(worldId);

  const updated: LevelProgress = {
    stars: Math.max(prev.stars, stars) as 0 | 1 | 2 | 3,
    plays: prev.plays + 1,
    bestScore: Math.max(prev.bestScore, score),
    lastPlayed: Date.now(),
    correct: prev.correct + firstTryCorrect,
    attempted: prev.attempted + total,
  };

  const levels = { ...state.levels, [levelId]: updated };
  const totalStars = Object.values(levels).reduce((n, l) => n + l.stars, 0);

  const today = new Date().toISOString().slice(0, 10);
  const activity = { ...state.activity, [today]: (state.activity[today] ?? 0) + minutes };

  const next: Progress = { ...state, levels, totalStars, activity };

  commit(next);

  // check world completion against the freshly committed state
  const nowComplete = worldComplete(worldId);
  const worldJustCleared = nowComplete && !wasWorldComplete;
  if (worldJustCleared && !state.rewards.includes(worldId)) {
    commit({ ...state, rewards: [...state.rewards, worldId] });
  }

  return { stars, improved: stars > prev.stars, worldJustCleared };
}

export function setSettings(patch: Partial<Pick<Progress, 'lang' | 'bilingual' | 'sound' | 'voice' | 'childName'>>) {
  commit({ ...state, ...patch });
}

export function setLang(lang: Lang) { setSettings({ lang }); }

export function resetAll() {
  const { childName, lang, bilingual, sound, voice } = state;
  commit({ ...defaults(), childName, lang, bilingual, sound, voice });
}

/* ============================================================
   Parent-zone summaries
   ============================================================ */
export interface WorldSummary {
  worldId: string;
  stars: number;
  maxStars: number;
  levelsDone: number;
  levelsTotal: number;
  accuracy: number | null;
}

export function summarise(): WorldSummary[] {
  return WORLDS.map(w => {
    let correct = 0, attempted = 0, stars = 0, done = 0;
    for (const l of w.levels) {
      const p = levelProgress(l.id);
      correct += p.correct; attempted += p.attempted; stars += p.stars;
      if (p.stars > 0) done++;
    }
    return {
      worldId: w.id,
      stars,
      maxStars: w.levels.length * 3,
      levelsDone: done,
      levelsTotal: w.levels.length,
      accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : null,
    };
  });
}

export function totalMinutes(): number {
  return Math.round(Object.values(state.activity).reduce((a, b) => a + b, 0));
}
