import type {
  BirdCond,
  BirdEvent,
  BirdLevel,
  BirdOp,
  BirdValue,
  Dir,
  MazeEvent,
  MazeLevel,
  MazeOp,
  RunOutcome,
  RunStatus,
} from '../games/types';

const DIRS: ReadonlyArray<readonly [number, number]> = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

const MAX_EVENTS = 12000;

function findCell(level: MazeLevel, char: string): { x: number; y: number } {
  for (let y = 0; y < level.map.length; y++) {
    const x = level.map[y].indexOf(char);
    if (x >= 0) return { x, y };
  }
  return { x: 1, y: 1 };
}

function isWall(level: MazeLevel, x: number, y: number): boolean {
  const cell = level.map[y]?.[x];
  return cell === undefined || cell === '#';
}

function turn(dir: Dir, way: 'left' | 'right'): Dir {
  return ((dir + (way === 'right' ? 1 : 3)) % 4) as Dir;
}

function ahead(x: number, y: number, dir: Dir): { x: number; y: number } {
  const [dx, dy] = DIRS[dir];
  return { x: x + dx, y: y + dy };
}

export interface MazeRun {
  events: MazeEvent[];
  outcome: RunOutcome;
}

export function runMaze(
  ops: MazeOp[],
  level: MazeLevel,
  blocks: number,
  maxSteps = 4000,
): MazeRun {
  const start = findCell(level, 'S');
  const goal = findCell(level, 'G');
  const dewIndex = new Map<string, number>();
  level.dew.forEach((d, i) => dewIndex.set(`${d.x},${d.y}`, i));

  let x = start.x;
  let y = start.y;
  let dir: Dir = level.startDir;
  let steps = 0;
  let status: RunStatus = ops.length === 0 ? 'empty' : 'running';
  const collected = new Set<number>();
  const events: MazeEvent[] = [];

  const snapshot = () => Array.from(collected).sort((a, b) => a - b);

  const push = (event: MazeEvent): void => {
    if (events.length < MAX_EVENTS) events.push(event);
  };

  const collectHere = (blockId?: string): void => {
    const index = dewIndex.get(`${x},${y}`);
    if (index !== undefined && !collected.has(index)) {
      collected.add(index);
      push({ kind: 'collect', x, y, dir, collected: snapshot(), blockId });
    }
  };

  const finish = (blockId?: string): void => {
    push({ kind: 'win', x, y, dir, collected: snapshot(), blockId });
    status = 'win';
  };

  const check = (blockId: string): void => {
    steps++;
    push({ kind: 'check', x, y, dir, collected: snapshot(), blockId });
  };

  const condition = (cond: 'left' | 'right' | 'forward'): boolean => {
    const nextDir: Dir = cond === 'forward' ? dir : cond === 'left' ? turn(dir, 'left') : turn(dir, 'right');
    const cell = ahead(x, y, nextDir);
    return !isWall(level, cell.x, cell.y);
  };

  const execute = (list: MazeOp[], depth: number): void => {
    if (depth > 80) {
      status = 'timeout';
      return;
    }
    for (const op of list) {
      if (status !== 'running') return;
      if (steps > maxSteps) {
        status = 'timeout';
        return;
      }
      switch (op.kind) {
        case 'move': {
          steps++;
          const cell = ahead(x, y, dir);
          if (isWall(level, cell.x, cell.y)) {
            push({ kind: 'crash', x, y, dir, collected: snapshot(), blockId: op.id, reason: 'wall' });
            status = 'crash';
            return;
          }
          x = cell.x;
          y = cell.y;
          push({ kind: 'move', x, y, dir, collected: snapshot(), blockId: op.id });
          collectHere(op.id);
          if (x === goal.x && y === goal.y) {
            finish(op.id);
            return;
          }
          break;
        }
        case 'turn': {
          steps++;
          dir = turn(dir, op.dir);
          push({ kind: 'turn', x, y, dir, collected: snapshot(), blockId: op.id });
          break;
        }
        case 'if': {
          check(op.id);
          execute(condition(op.cond) ? op.body : op.elseBody, depth + 1);
          break;
        }
        case 'forever': {
          if (op.body.length === 0) {
            status = 'timeout';
            return;
          }
          while (status === 'running' && steps <= maxSteps) {
            execute(op.body, depth + 1);
          }
          if (status === 'running' && steps > maxSteps) status = 'timeout';
          return;
        }
      }
    }
  };

  execute(ops, 0);
  if (status === 'running') status = 'timeout';

  return {
    events,
    outcome: {
      status,
      collected: collected.size,
      totalBonus: level.dew.length,
      blocks,
      steps,
    },
  };
}

function distance(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(ax - bx, ay - by);
}

function pointSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSq = dx * dx + dy * dy;
  if (lengthSq === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lengthSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function hitsWall(level: BirdLevel, x: number, y: number): boolean {
  if (x < 2 || x > 98 || y < 2 || y > 98) return true;
  return level.walls.some((w) => pointSegment(x, y, w.x1, w.y1, w.x2, w.y2) < 2.4);
}

function evalValue(value: BirdValue, x: number, y: number): number {
  if (value.kind === 'num') return value.value;
  return value.xy === 'x' ? x : y;
}

function evalCond(cond: BirdCond, x: number, y: number, hasWorm: boolean): boolean {
  switch (cond.kind) {
    case 'noWorm':
      return !hasWorm;
    case 'cmp': {
      const a = evalValue(cond.a, x, y);
      const b = evalValue(cond.b, x, y);
      if (cond.op === '<') return a < b;
      if (cond.op === '>') return a > b;
      return Math.abs(a - b) < 0.0001;
    }
    case 'and':
      return evalCond(cond.a, x, y, hasWorm) && evalCond(cond.b, x, y, hasWorm);
    default:
      return false;
  }
}

export interface BirdRun {
  events: BirdEvent[];
  outcome: RunOutcome;
}

export function runBird(
  ops: BirdOp[],
  level: BirdLevel,
  blocks: number,
  maxSteps = 4000,
): BirdRun {
  let x = level.start.x;
  let y = level.start.y;
  let angle = level.startAngle;
  let steps = 0;
  let status: RunStatus = ops.length === 0 ? 'empty' : 'running';
  const collected = new Set<string>();
  const events: BirdEvent[] = [];

  const feathers = new Set(level.feathers.map((_, i) => `f${i}`));
  const snapshot = () => Array.from(collected);
  const bonusCount = () => Array.from(collected).filter((id) => feathers.has(id)).length;

  const push = (event: BirdEvent): void => {
    if (events.length < MAX_EVENTS) events.push(event);
  };

  const collectNear = (blockId?: string): void => {
    if (level.worm && !collected.has('worm')) {
      if (distance(x, y, level.worm.x, level.worm.y) < 2.5) {
        collected.add('worm');
        push({ kind: 'collect', x, y, angle, collected: snapshot(), blockId });
      }
    }
    level.feathers.forEach((feather, i) => {
      const id = `f${i}`;
      if (collected.has(id)) return;
      if (distance(x, y, feather.x, feather.y) < 4.5) {
        collected.add(id);
        push({ kind: 'collect', x, y, angle, collected: snapshot(), blockId });
      }
    });
  };

  const execute = (list: BirdOp[], depth: number): void => {
    if (depth > 60) {
      status = 'timeout';
      return;
    }
    for (const op of list) {
      if (status !== 'running') return;
      if (steps > maxSteps) {
        status = 'timeout';
        return;
      }
      if (op.kind === 'fly') {
        steps++;
        angle = op.angle;
        const rad = (angle * Math.PI) / 180;
        const nx = x + Math.cos(rad);
        const ny = y - Math.sin(rad);
        if (hitsWall(level, nx, ny)) {
          push({ kind: 'crash', x, y, angle, collected: snapshot(), blockId: op.id });
          status = 'crash';
          return;
        }
        x = nx;
        y = ny;
        push({ kind: 'fly', x, y, angle, collected: snapshot(), blockId: op.id });
        collectNear(op.id);
        const wormReady = !level.worm || collected.has('worm');
        if (wormReady && distance(x, y, level.nest.x, level.nest.y) < 5) {
          push({ kind: 'win', x, y, angle, collected: snapshot(), blockId: op.id });
          status = 'win';
          return;
        }
      } else if (op.kind === 'if') {
        execute(evalCond(op.cond, x, y, collected.has('worm')) ? op.then : op.else, depth + 1);
      }
    }
  };

  while (status === 'running') {
    const before = steps;
    execute(ops, 0);
    if (status !== 'running') break;
    if (steps === before || steps > maxSteps) {
      status = 'timeout';
      break;
    }
  }

  return {
    events,
    outcome: {
      status,
      collected: bonusCount(),
      totalBonus: level.feathers.length,
      blocks,
      steps,
    },
  };
}
