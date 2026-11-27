export type GameId = 'maze' | 'bird';

export type Dir = 0 | 1 | 2 | 3; // 0 leste, 1 sul, 2 oeste, 3 norte

export type RunStatus = 'running' | 'win' | 'crash' | 'timeout' | 'empty' | 'cancelled';

export type MazeCond = 'left' | 'right' | 'forward';

export type MazeOp =
  | { kind: 'move'; id: string }
  | { kind: 'turn'; dir: 'left' | 'right'; id: string }
  | { kind: 'forever'; body: MazeOp[]; id: string }
  | { kind: 'if'; cond: MazeCond; body: MazeOp[]; elseBody: MazeOp[]; id: string };

export interface StarGoals {
  finish: string;
  bonus: string;
  budget: string;
}

export interface MazeLevel {
  id: number;
  name: string;
  concept: string;
  map: string[];
  startDir: Dir;
  budget: number;
  optimalBlocks: number;
  dew: Array<{ x: number; y: number }>;
  hints: [string, string, string];
  solution: Array<'F' | 'L' | 'R'>;
  goals: StarGoals;
}

export interface BirdPoint {
  x: number;
  y: number;
}

export interface BirdWall {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface BirdGuide {
  axis: 'x' | 'y';
  value: number;
}

export type BirdValue =
  | { kind: 'num'; value: number }
  | { kind: 'pos'; xy: 'x' | 'y' };

export type BirdCond =
  | { kind: 'noWorm' }
  | { kind: 'cmp'; a: BirdValue; op: '<' | '>' | '='; b: BirdValue }
  | { kind: 'and'; a: BirdCond; b: BirdCond };

export type BirdOp =
  | { kind: 'fly'; angle: number; id?: string }
  | { kind: 'if'; cond: BirdCond; then: BirdOp[]; else: BirdOp[]; id?: string };

export interface BirdLevel {
  id: number;
  name: string;
  concept: string;
  mission: string;
  start: BirdPoint;
  startAngle: number;
  nest: BirdPoint;
  worm: BirdPoint | null;
  feathers: BirdPoint[];
  walls: BirdWall[];
  guides?: BirdGuide[];
  budget: number;
  optimalBlocks: number;
  hints: [string, string, string];
  solution: BirdOp[];
  goals: StarGoals;
}

export interface MazeEvent {
  kind: 'move' | 'turn' | 'check' | 'collect' | 'crash' | 'win';
  x: number;
  y: number;
  dir: Dir;
  collected: number[];
  blockId?: string;
  reason?: 'wall' | 'edge';
}

export interface BirdEvent {
  kind: 'fly' | 'collect' | 'crash' | 'win';
  x: number;
  y: number;
  angle: number;
  collected: string[];
  blockId?: string;
}

export interface RunOutcome {
  status: RunStatus;
  collected: number;
  totalBonus: number;
  blocks: number;
  steps: number;
}

export interface SessionProgress {
  collected: number;
  totalBonus: number;
  blocks: number;
}
