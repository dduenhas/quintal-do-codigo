import type { StarSet } from '../app/store';
import type { RunStatus } from '../games/types';

export function scoreStars(
  status: RunStatus,
  collected: number,
  totalBonus: number,
  blocks: number,
  budget: number,
): StarSet {
  const won = status === 'win';
  const bonus = totalBonus === 0 || collected >= totalBonus;
  return [won, won && bonus, won && blocks <= budget];
}
