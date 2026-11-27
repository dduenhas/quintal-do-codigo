import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import '@fontsource/caprasimo/latin-400.css';
import '@fontsource/patrick-hand/latin-400.css';
import './styles/tokens.css';
import './styles/app.css';

import * as Blockly from 'blockly';
import * as PtBr from 'blockly/msg/pt-br';
import { audio } from './audio/engine';
import { findLevel } from './app/catalog';
import type { Route } from './app/route';
import { store } from './app/store';
import { renderHome } from './screens/home';
import { renderMap } from './screens/map';
import { renderPlay } from './screens/play';
import { clear } from './ui/ui';

Blockly.setLocale(PtBr as unknown as Record<string, string>);

const app = document.querySelector<HTMLElement>('#app');
if (!app) throw new Error('Elemento #app não encontrado.');
const root = app;

let cleanup: (() => void) | null = null;
let booted = false;
let generation = 0;

function quietMotion(): boolean {
  return document.documentElement.classList.contains('reduced-motion');
}

function settle(next: Route): Route {
  if (next.name !== 'play') return next;
  const level = findLevel(next.game, next.level);
  if (!level || !store.isUnlocked(next.game, next.level)) return { name: 'map', game: next.game };
  return next;
}

function mount(next: Route): (() => void) | null {
  if (next.name === 'home') return renderHome(root, go);
  if (next.name === 'map') return renderMap(root, next.game, go);
  return renderPlay(root, next.game, next.level, go);
}

function go(next: Route): void {
  const route = settle(next);
  const stamp = ++generation;
  const leaving = booted ? root.firstElementChild : null;
  const finish = () => {
    if (stamp !== generation) return;
    cleanup?.();
    cleanup = null;
    clear(root);
    document.body.classList.toggle('is-playing', route.name === 'play');
    if (booted) audio.play('page');
    cleanup = mount(route);
    const entered = root.firstElementChild;
    if (!(entered instanceof HTMLElement) || !booted || quietMotion()) return;
    entered.classList.add('is-entering');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => entered.classList.add('is-shown'));
    });
  };

  if (!(leaving instanceof HTMLElement) || quietMotion()) {
    finish();
    return;
  }
  leaving.classList.add('is-leaving');
  window.setTimeout(finish, 280);
}

document.addEventListener('pointerdown', () => audio.unlock(), { once: true });
go({ name: 'home' });
booted = true;
