import { birdLevels } from '../games/bird/levels';
import { mazeLevels } from '../games/maze/levels';
import type { BirdLevel, MazeLevel } from '../games/types';
import type { GameId } from './store';

export interface GameCatalog {
  id: GameId;
  title: string;
  blurb: string;
  bonus: string;
  crash: string;
  win: string;
  levels: MazeLevel[] | BirdLevel[];
}

export const catalog: Record<GameId, GameCatalog> = {
  maze: {
    id: 'maze',
    title: 'Labirinto do Bino',
    blurb: 'Sequências, giros e laços.',
    bonus: 'Gotas',
    crash: 'O Bino bateu na cerca. Volte um passo e mude o caminho.',
    win: 'O Bino achou a casinha!',
    levels: mazeLevels,
  },
  bird: {
    id: 'bird',
    title: 'Voo da Fia',
    blurb: 'Ângulos, decisões e lógica.',
    bonus: 'Penas',
    crash: 'A Fia bateu num galho. Ajuste o ângulo ou a decisão.',
    win: 'A Fia chegou no ninho!',
    levels: birdLevels,
  },
};

export function maxLevel(game: GameId): number {
  return catalog[game].levels.length;
}

export function findLevel(game: GameId, id: number): MazeLevel | BirdLevel | undefined {
  return catalog[game].levels.find((level) => level.id === id);
}
