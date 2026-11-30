import { audio } from '../audio/engine';
import { catalog, maxLevel } from '../app/catalog';
import type { Go } from '../app/route';
import type { GameId } from '../app/store';
import { store } from '../app/store';
import { screenTools } from '../ui/chrome';
import { levelNav } from '../ui/level-nav';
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
    info.levels.forEach((level) => {
      const item = el('li', 'map-item');
      const node = el('div', `map-node${level.id === next ? ' is-next' : ''}`);
      const index = el('span', 'node-index');
      index.textContent = String(level.id);
      const name = el('span', 'node-name');
      name.textContent = level.name;
      const concept = el('span', 'node-concept');
      concept.textContent = level.concept;
      const stars = el('span', 'node-stars');
      stars.innerHTML = starsMarkup(store.get().games[game].stars[level.id]);
      node.append(index, name, concept, stars);
      const best = store.get().games[game].bestBlocks[level.id];
      if (best !== undefined) {
        const note = el('span', 'node-best');
        note.textContent = `melhor: ${best} blocos`;
        node.append(note);
      }

      const overlay = el('div', 'node-overlay');
      overlay.setAttribute('role', 'group');
      overlay.setAttribute('aria-label', `Fase ${level.id}, ${level.name}`);
      const fresh = el('button', 'btn btn-danger');
      fresh.type = 'button';
      fresh.textContent = 'Iniciar novo';
      fresh.addEventListener('click', () => {
        audio.play('ui');
        store.resetLevel(game, level.id);
        go({ name: 'play', game, level: level.id });
      });
      const resume = el('button', 'btn');
      resume.type = 'button';
      resume.textContent = 'Continuar';
      resume.addEventListener('click', () => {
        audio.play('ui');
        go({ name: 'play', game, level: level.id });
      });
      overlay.append(fresh, resume);
      node.append(overlay);
      node.addEventListener('click', (event) => {
        const target = event.target;
        if (!(target instanceof Element) || target.closest('button')) return;
        node.classList.toggle('is-open');
      });
      item.append(node);
      path.append(item);
    });

    screen.append(head, levelNav(game, null, go), path);
    host.append(screen);
    document.title = `${info.title} · Quintal do Código`;
  };

  const onPointer = (event: PointerEvent): void => {
    if (!(event.target instanceof Node)) return;
    host.querySelectorAll('.map-node.is-open').forEach((open) => {
      if (!open.contains(event.target as Node)) open.classList.remove('is-open');
    });
  };
  document.addEventListener('pointerdown', onPointer);

  draw();
  const unsubscribe = store.subscribe(draw);
  return () => {
    document.removeEventListener('pointerdown', onPointer);
    unsubscribe();
  };
}
