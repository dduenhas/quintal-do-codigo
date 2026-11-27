import type { GameId } from './store';

export type Route =
  | { name: 'home' }
  | { name: 'map'; game: GameId }
  | { name: 'play'; game: GameId; level: number };

export type Go = (route: Route) => void;
