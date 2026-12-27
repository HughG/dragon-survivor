export type EggType = 'wood' | 'fire' | 'water';

export interface State {
  v: 1;
  player: { x: number; y: number };
  collected: string[];
  counts: Record<EggType, number>;
  metres: number;
  seconds: number;
  updated: string;
}

export const KEY = 'dragon.save.v1';

export function blank(): State {
  return {
    v: 1,
    player: { x: 300, y: 500 },
    collected: [],
    counts: { wood: 0, fire: 0, water: 0 },
    metres: 0,
    seconds: 0,
    updated: '',
  };
}

/** Returns the saved state, or a fresh one. Never throws: a bad save is a new game. */
export function load(): { state: State; restored: boolean; raw: string | null } {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
    if (!raw) return { state: blank(), restored: false, raw };
    const p = JSON.parse(raw) as Partial<State>;
    if (p?.v !== 1) return { state: blank(), restored: false, raw };
    const b = blank();
    return {
      state: {
        ...b,
        ...p,
        player: { ...b.player, ...p.player },
        counts: { ...b.counts, ...p.counts },
        collected: Array.isArray(p.collected) ? p.collected : [],
      },
      restored: true,
      raw,
    };
  } catch {
    return { state: blank(), restored: false, raw };
  }
}

export function store(s: State): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...s, updated: new Date().toISOString() }));
    return true;
  } catch {
    return false;
  }
}

export function clear(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to do */
  }
}
