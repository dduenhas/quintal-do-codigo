import { describe, expect, it } from 'vitest';
import { birdLevels } from '../src/games/bird/levels';
import { mazeLevels } from '../src/games/maze/levels';
import type { MazeOp } from '../src/games/types';
import { runBird, runMaze } from '../src/runtime/interpreter';

function mazeSolution(letters: Array<'F' | 'L' | 'R'>): MazeOp[] {
  return letters.map((letter, index) => {
    if (letter === 'F') return { kind: 'move', id: `m${index}` };
    return { kind: 'turn', dir: letter === 'L' ? 'left' : 'right', id: `t${index}` };
  });
}

const forever = (body: MazeOp[]): MazeOp[] => [{ kind: 'forever', id: 'loop', body }];
const move: MazeOp = { kind: 'move', id: 'move' };
const turnLeft: MazeOp = { kind: 'turn', dir: 'left', id: 'left' };
const turnRight: MazeOp = { kind: 'turn', dir: 'right', id: 'right' };
const ifLeft = (body: MazeOp[], elseBody: MazeOp[] = []): MazeOp => ({
  kind: 'if',
  id: 'if-left',
  cond: 'left',
  body,
  elseBody,
});
const ifForward = (body: MazeOp[], elseBody: MazeOp[] = []): MazeOp => ({
  kind: 'if',
  id: 'if-forward',
  cond: 'forward',
  body,
  elseBody,
});

describe('labirinto', () => {
  it('tem mapas retangulares com início e fim', () => {
    for (const level of mazeLevels) {
      const width = level.map[0].length;
      expect(level.map.every((row) => row.length === width), `fase ${level.id}`).toBe(true);
      expect(level.map.join('')).toContain('S');
      expect(level.map.join('')).toContain('G');
    }
  });

  it('todas as fases são solucionáveis e coletam todo o orvalho', () => {
    for (const level of mazeLevels) {
      const result = runMaze(mazeSolution(level.solution), level, level.optimalBlocks);
      expect(result.outcome.status, `fase ${level.id}`).toBe('win');
      expect(result.outcome.collected, `fase ${level.id}`).toBe(level.dew.length);
      expect(level.optimalBlocks).toBeLessThanOrEqual(level.budget);
    }
  });

  it('laço com condição resolve as fases de algoritmo', () => {
    const cases: Array<[number, MazeOp[]]> = [
      [3, forever([move])],
      [6, forever([move, ifLeft([turnLeft])])],
      [7, forever([ifForward([move], [turnRight])])],
      [9, forever([ifForward([move], [turnLeft])])],
      [10, forever([ifForward([move], [turnLeft])])],
    ];
    for (const [id, program] of cases) {
      const level = mazeLevels.find((item) => item.id === id)!;
      const result = runMaze(program, level, level.optimalBlocks);
      expect(result.outcome.status, `fase ${id}`).toBe('win');
    }
  });

  it('laço vazio não impede os blocos seguintes', () => {
    const level = mazeLevels[0];
    const result = runMaze([{ kind: 'forever', id: 'vazio', body: [] }, move], level, 2);
    expect(result.events.some((event) => event.kind === 'move')).toBe(true);
  });

  it('bater na cerca encerra com crash', () => {
    const level = mazeLevels[0];
    const result = runMaze(mazeSolution(['R', 'F']), level, 2);
    expect(result.outcome.status).toBe('crash');
  });
});

describe('pássaro', () => {
  it('todas as fases são solucionáveis e coletam todas as penas', () => {
    for (const level of birdLevels) {
      const result = runBird(level.solution, level, level.optimalBlocks);
      expect(result.outcome.status, `fase ${level.id}`).toBe('win');
      expect(result.outcome.collected, `fase ${level.id}`).toBe(level.feathers.length);
      expect(level.optimalBlocks).toBeLessThanOrEqual(level.budget);
    }
  });

  it('ninho e minhoca ficam separados', () => {
    for (const level of birdLevels) {
      if (!level.worm) continue;
      const gap = Math.hypot(level.nest.x - level.worm.x, level.nest.y - level.worm.y);
      expect(gap, `fase ${level.id}`).toBeGreaterThanOrEqual(18);
    }
  });

  it('não vence sem a minhoca', () => {
    const level = birdLevels.find((item) => item.id === 2)!;
    const result = runBird([{ kind: 'fly', angle: 0 }], level, 1);
    expect(result.outcome.status).not.toBe('win');
  });

  it('parede encerra com crash', () => {
    const level = birdLevels.find((item) => item.id === 4)!;
    const result = runBird([{ kind: 'fly', angle: 0 }], level, 1);
    expect(result.outcome.status).toBe('crash');
  });
});
