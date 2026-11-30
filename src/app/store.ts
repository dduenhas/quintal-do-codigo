export type GameId = 'maze' | 'bird';

export type StarSet = [boolean, boolean, boolean];

export interface GameProgress {
  stars: Record<number, StarSet>;
  bestBlocks: Record<number, number>;
  unlocked: number;
}

export interface Settings {
  sfx: boolean;
  music: boolean;
  voice: boolean;
  reducedMotion: boolean;
  largeText: boolean;
  largeTargets: boolean;
  highContrast: boolean;
  plainType: boolean;
}

export interface SaveState {
  version: 1;
  settings: Settings;
  games: Record<GameId, GameProgress>;
  seenHints: string[];
  programs: Record<GameId, Record<string, unknown>>;
  player: { hat: string; colour: string };
}

const KEY = 'quintal-do-codigo:v1';

const prefersReduced =
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function emptyProgress(): GameProgress {
  return { stars: {}, bestBlocks: {}, unlocked: 1 };
}

function readPrograms(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return value as Record<string, unknown>;
}

export function defaultState(): SaveState {
  return {
    version: 1,
    settings: {
      sfx: true,
      music: true,
      voice: false,
      reducedMotion: prefersReduced,
      largeText: false,
      largeTargets: false,
      highContrast: false,
      plainType: false,
    },
    games: {
      maze: emptyProgress(),
      bird: emptyProgress(),
    },
    seenHints: [],
    programs: { maze: {}, bird: {} },
    player: { hat: 'none', colour: 'terracotta' },
  };
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

class Store {
  private state: SaveState = defaultState();
  private listeners = new Set<(s: SaveState) => void>();

  constructor() {
    this.load();
    this.applyAccessibility();
  }

  get(): SaveState {
    return this.state;
  }

  subscribe(fn: (s: SaveState) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    for (const fn of this.listeners) fn(this.state);
  }

  private load(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<SaveState>;
      const base = defaultState();
      this.state = {
        ...base,
        ...parsed,
        version: 1,
        settings: { ...base.settings, ...(parsed.settings ?? {}) },
        games: {
          maze: { ...base.games.maze, ...(parsed.games?.maze ?? {}) },
          bird: { ...base.games.bird, ...(parsed.games?.bird ?? {}) },
        },
        player: { ...base.player, ...(parsed.player ?? {}) },
        seenHints: Array.isArray(parsed.seenHints) ? parsed.seenHints : [],
        programs: {
          maze: readPrograms(parsed.programs?.maze),
          bird: readPrograms(parsed.programs?.bird),
        },
      };
    } catch {
      this.state = defaultState();
    }
  }

  persist(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(KEY, JSON.stringify(this.state));
    } catch {
      /* modo privado / cota cheia */
    }
  }

  updateSettings(patch: Partial<Settings>): void {
    this.state.settings = { ...this.state.settings, ...patch };
    this.applyAccessibility();
    this.persist();
    this.emit();
  }

  applyAccessibility(): void {
    if (typeof document === 'undefined') return;
    const settings = this.state.settings;
    const root = document.documentElement;
    root.classList.toggle('reduced-motion', settings.reducedMotion);
    root.classList.toggle('a11y-large-text', settings.largeText);
    root.classList.toggle('a11y-targets', settings.largeTargets);
    root.classList.toggle('a11y-contrast', settings.highContrast);
    root.classList.toggle('a11y-plain', settings.plainType);
  }

  markHint(id: string): void {
    if (!this.state.seenHints.includes(id)) {
      this.state.seenHints.push(id);
      this.persist();
    }
  }

  recordWin(game: GameId, level: number, stars: StarSet, blocks: number, maxLevel: number): void {
    const progress = this.state.games[game];
    const previous = progress.stars[level] ?? [false, false, false];
    progress.stars[level] = [
      previous[0] || stars[0],
      previous[1] || stars[1],
      previous[2] || stars[2],
    ];
    const best = progress.bestBlocks[level];
    progress.bestBlocks[level] = best === undefined ? blocks : Math.min(best, blocks);
    progress.unlocked = Math.max(progress.unlocked, Math.min(level + 1, maxLevel));
    this.persist();
    this.emit();
  }

  resetProgress(): void {
    const settings = clone(this.state.settings);
    this.state = defaultState();
    this.state.settings = settings;
    this.applyAccessibility();
    this.persist();
    this.emit();
  }

  resetLevel(game: GameId, level: number): void {
    const progress = this.state.games[game];
    delete progress.stars[level];
    delete progress.bestBlocks[level];
    delete this.state.programs[game][String(level)];
    const prefix = `${game}:${level}:`;
    this.state.seenHints = this.state.seenHints.filter((id) => !id.startsWith(prefix));
    this.persist();
    this.emit();
  }

  rememberProgram(game: GameId, level: number, data: unknown): void {
    this.state.programs[game][String(level)] = data;
    this.persist();
  }

  recallProgram(game: GameId, level: number): unknown | null {
    return this.state.programs[game][String(level)] ?? null;
  }

  totalStars(game: GameId): number {
    return Object.values(this.state.games[game].stars).reduce(
      (sum, set) => sum + set.filter(Boolean).length,
      0,
    );
  }

  nextLevel(game: GameId, maxLevel: number): number {
    const p = this.state.games[game];
    for (let i = 1; i <= maxLevel; i++) {
      if (!p.stars[i]?.[0]) return i;
    }
    return maxLevel;
  }
}

export const store = new Store();
