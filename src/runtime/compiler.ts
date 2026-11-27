import type * as Blockly from 'blockly';
import type {
  BirdCond,
  BirdOp,
  BirdValue,
  MazeCond,
  MazeOp,
} from '../games/types';

const FALSE_COND: BirdCond = {
  kind: 'cmp',
  a: { kind: 'num', value: 0 },
  op: '=',
  b: { kind: 'num', value: 1 },
};

function field(block: Blockly.Block, name: string, fallback: string): string {
  return block.getField(name) ? block.getFieldValue(name) : fallback;
}

function next(block: Blockly.Block | null): Blockly.Block | null {
  return block ? block.getNextBlock() : null;
}

function compileMazeStatements(first: Blockly.Block | null): MazeOp[] {
  const ops: MazeOp[] = [];
  let block = first;
  while (block) {
    if (block.type === 'maze_moveForward') {
      ops.push({ kind: 'move', id: block.id });
    } else if (block.type === 'maze_turn') {
      const dir = field(block, 'DIR', 'left') === 'right' ? 'right' : 'left';
      ops.push({ kind: 'turn', dir, id: block.id });
    } else if (block.type === 'maze_forever') {
      const body = block.getInputTargetBlock('DO');
      ops.push({ kind: 'forever', body: compileMazeStatements(body), id: block.id });
    } else if (block.type === 'maze_if' || block.type === 'maze_ifElse') {
      const raw = field(block, 'COND', 'forward');
      const cond: MazeCond = raw === 'left' || raw === 'right' ? raw : 'forward';
      const body = compileMazeStatements(block.getInputTargetBlock('DO'));
      const elseBody =
        block.type === 'maze_ifElse'
          ? compileMazeStatements(block.getInputTargetBlock('ELSE'))
          : [];
      ops.push({ kind: 'if', cond, body, elseBody, id: block.id });
    }
    block = next(block);
  }
  return ops;
}

function compileBirdValue(block: Blockly.Block | null): BirdValue {
  if (!block) return { kind: 'num', value: 0 };
  if (block.type === 'bird_position') {
    const xy = field(block, 'XY', 'x') === 'y' ? 'y' : 'x';
    return { kind: 'pos', xy };
  }
  if (block.type === 'q_number' || block.type === 'math_number') {
    const value = Number(block.getFieldValue('NUM'));
    return { kind: 'num', value: Number.isFinite(value) ? value : 0 };
  }
  return { kind: 'num', value: 0 };
}

function compileBirdCond(block: Blockly.Block | null): BirdCond {
  if (!block) return FALSE_COND;
  if (block.type === 'bird_noWorm') return { kind: 'noWorm' };
  if (block.type === 'bird_compare') {
    const raw = field(block, 'OP', '<');
    const op = raw === '>' || raw === '=' ? raw : '<';
    return {
      kind: 'cmp',
      a: compileBirdValue(block.getInputTargetBlock('A')),
      op,
      b: compileBirdValue(block.getInputTargetBlock('B')),
    };
  }
  if (block.type === 'bird_and') {
    return {
      kind: 'and',
      a: compileBirdCond(block.getInputTargetBlock('A')),
      b: compileBirdCond(block.getInputTargetBlock('B')),
    };
  }
  return FALSE_COND;
}

function compileBirdStatements(first: Blockly.Block | null): BirdOp[] {
  const ops: BirdOp[] = [];
  let block = first;
  while (block) {
    if (block.type === 'bird_heading') {
      const angle = Number(block.getFieldValue('ANGLE'));
      ops.push({ kind: 'fly', angle: Number.isFinite(angle) ? angle : 0, id: block.id });
    } else if (block.type === 'bird_ifElse') {
      ops.push({
        kind: 'if',
        cond: compileBirdCond(block.getInputTargetBlock('COND')),
        then: compileBirdStatements(block.getInputTargetBlock('DO')),
        else: compileBirdStatements(block.getInputTargetBlock('ELSE')),
        id: block.id,
      });
    }
    block = next(block);
  }
  return ops;
}

export function countBlocks(workspace: Blockly.WorkspaceSvg): number {
  return workspace.getAllBlocks(false).filter((b) => !b.isShadow()).length;
}

export function compileMaze(workspace: Blockly.WorkspaceSvg): { ops: MazeOp[]; blocks: number } {
  const tops = workspace.getTopBlocks(true);
  const ops: MazeOp[] = [];
  for (const top of tops) {
    if (top.type.startsWith('maze_')) ops.push(...compileMazeStatements(top));
  }
  return { ops, blocks: countBlocks(workspace) };
}

export function compileBird(workspace: Blockly.WorkspaceSvg): { ops: BirdOp[]; blocks: number } {
  const tops = workspace.getTopBlocks(true);
  const ops: BirdOp[] = [];
  for (const top of tops) {
    if (top.type.startsWith('bird_')) ops.push(...compileBirdStatements(top));
  }
  return { ops, blocks: countBlocks(workspace) };
}
