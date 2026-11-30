import { findLevel, maxLevel } from '../app/catalog';
import type { Go } from '../app/route';
import type { GameId } from '../app/store';
import { store } from '../app/store';
import { audio } from '../audio/engine';
import { el } from './ui';

export function levelNav(game: GameId, current: number | null, go: Go): HTMLElement {
  const nav = el('nav', `level-jump level-jump-${game}`);
  nav.setAttribute('aria-label', 'Fases');
  const stars = store.get().games[game].stars;
  for (let id = 1; id <= maxLevel(game); id += 1) {
    const button = el('button', 'level-jump-btn');
    button.type = 'button';
    button.textContent = String(id);
    const level = findLevel(game, id);
    button.setAttribute('aria-label', level ? `Fase ${id}, ${level.name}` : `Fase ${id}`);
    if (id === current) button.setAttribute('aria-current', 'page');
    if (stars[id]?.[0]) button.classList.add('is-done');
    button.addEventListener('click', () => {
      if (id === current) return;
      audio.play('ui');
      go({ name: 'play', game, level: id });
    });
    nav.append(button);
  }
  return nav;
}
