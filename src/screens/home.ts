import { binoSvg, fiaSvg, homeBackdrop, icon } from '../art/art';
import { audio } from '../audio/engine';
import { catalog, maxLevel } from '../app/catalog';
import type { Go } from '../app/route';
import type { GameId } from '../app/store';
import { store } from '../app/store';
import { screenTools } from '../ui/chrome';
import { clear, el, modal, toast } from '../ui/ui';

function actionLabel(game: GameId): string {
  const state = store.get().games[game];
  if (store.totalStars(game) === 0) return 'Começar';
  const last = maxLevel(game);
  const cleared = Array.from({ length: last }, (_, index) => index + 1).every((id) => state.stars[id]?.[0]);
  return cleared ? 'Jogar de novo' : 'Continuar';
}

function card(game: GameId, go: Go): HTMLElement {
  const info = catalog[game];
  const article = el('article', `home-card home-card-${game}`);
  const art = el('div', 'card-art', game === 'maze' ? binoSvg() : fiaSvg());
  const title = el('h2', 'card-title');
  title.textContent = info.title;
  const blurb = el('p', 'card-blurb');
  blurb.textContent = info.blurb;
  const total = store.totalStars(game);
  const max = maxLevel(game) * 3;
  const stars = el('p', 'card-count');
  stars.innerHTML = `${icon('star')}<span>${total} de ${max} estrelas</span>`;

  const actions = el('div', 'card-actions');
  const play = el('button', 'btn btn-primary');
  play.type = 'button';
  play.textContent = actionLabel(game);
  play.addEventListener('click', () => {
    audio.play('ui');
    go({ name: 'play', game, level: store.nextLevel(game, maxLevel(game)) });
  });
  const map = el('button', 'btn btn-ghost');
  map.type = 'button';
  map.textContent = 'Ver fases';
  map.addEventListener('click', () => {
    audio.play('ui');
    go({ name: 'map', game });
  });
  actions.append(play, map);
  article.append(art, title, blurb, stars, actions);
  return article;
}

async function confirmReset(): Promise<void> {
  const confirm = await modal({
    title: 'Resetar o progresso?',
    body: 'As estrelas e os programas de todas as fases somem. Os ajustes ficam.',
    actions: [
      { label: 'Resetar', value: 'yes', kind: 'danger' },
      { label: 'Cancelar', value: 'no', kind: 'ghost' },
    ],
  });
  if (confirm !== 'yes') return;
  store.resetProgress();
  audio.stopMusic();
  if (store.get().settings.music) audio.setMusicEnabled(true);
  toast('Progresso apagado.', 'ok');
}

export function renderHome(host: HTMLElement, go: Go): () => void {
  const draw = (): void => {
    clear(host);
    const screen = el('main', 'home');
    const bg = el('div', 'home-bg', homeBackdrop());
    const content = el('div', 'home-content');
    const head = el('header', 'home-head');
    const seal = el('p', 'home-seal');
    seal.textContent = 'um jogo de blocos';
    const title = el('h1', 'home-title');
    title.textContent = 'Quintal do Código';
    const lead = el('p', 'home-lead');
    lead.textContent = 'Ajude o Bino a achar a casinha e a Fia a chegar no ninho.';
    head.append(seal, title, lead, screenTools(() => go({ name: 'home' }), 'screen-tools home-tools'));

    const cards = el('div', 'home-cards');
    cards.append(card('maze', go), card('bird', go));

    const reset = el('button', 'btn btn-danger home-reset');
    reset.type = 'button';
    reset.textContent = 'Resetar progresso';
    reset.addEventListener('click', () => {
      audio.play('ui');
      void confirmReset();
    });

    const foot = el('p', 'home-foot');
    foot.innerHTML = `${icon('star')}<span>feito para crianças</span>`;
    content.append(head, cards, reset, foot);
    screen.append(bg, content);
    host.append(screen);
    document.title = 'Quintal do Código';
  };

  draw();
  return store.subscribe(draw);
}
