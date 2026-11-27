import { icon } from '../art/art';
import { audio } from '../audio/engine';
import { catalog, maxLevel } from '../app/catalog';
import type { Go } from '../app/route';
import type { GameId } from '../app/store';
import { store } from '../app/store';
import { screenTools } from '../ui/chrome';
import { clear, el, iconButton, starsMarkup } from '../ui/ui';

export function renderMap(host: HTMLElement, game: GameId, go: Go): () => void {
  const draw = (): void => {
    clear(host);
    const info = catalog[game];
    const screen = el('main', 'map-screen');
    const head = el('header', 'map-head');
    const back = iconButton('home', 'Voltar ao início');
    back.addEventListener('click', () => go({ name: 'home' }));
    const titles = el('div', 'map-titles');
    const title = el('h1', 'map-title');
    title.textContent = info.title;
    const count = el('p', 'map-count');
    count.textContent = `${store.totalStars(game)} de ${maxLevel(game) * 3} estrelas`;
    titles.append(title, count);
    head.append(back, titles, screenTools(() => go({ name: 'home' })));

    const path = el('ol', 'map-path');
    const next = store.nextLevel(game, maxLevel(game));
    info.levels.forEach((level, position) => {
      const row = Math.floor(position / 5);
      const col = position % 5;
      const unlocked = store.isUnlocked(game, level.id);
      const item = el('li', 'map-item');
      item.style.order = String(row * 5 + (row % 2 === 0 ? col : 4 - col));
      const button = el('button', `map-node${level.id === next && unlocked ? ' is-next' : ''}${unlocked ? '' : ' is-locked'}`);
      button.type = 'button';
      button.disabled = !unlocked;
      const index = el('span', 'node-index');
      index.textContent = String(level.id);
      const name = el('span', 'node-name');
      name.textContent = level.name;
      const concept = el('span', 'node-concept');
      concept.textContent = level.concept;
      button.append(index, name, concept);
      if (unlocked) {
        const stars = el('span', 'node-stars');
        stars.innerHTML = starsMarkup(store.get().games[game].stars[level.id]);
        button.append(stars);
        const best = store.get().games[game].bestBlocks[level.id];
        if (best !== undefined) {
          const note = el('span', 'node-best');
          note.textContent = `melhor: ${best} blocos`;
          button.append(note);
        }
        button.addEventListener('click', () => {
          audio.play('ui');
          go({ name: 'play', game, level: level.id });
        });
      } else {
        const lock = el('span', 'node-lock', icon('lock'));
        button.append(lock);
      }
      item.append(button);
      path.append(item);
    });

    screen.append(head, path);
    host.append(screen);
    document.title = `${info.title} · Quintal do Código`;
  };

  draw();
  return store.subscribe(draw);
}
