import { icon, type IconName } from '../art/art';
import { audio } from '../audio/engine';
import type { StarSet } from '../app/store';

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  html?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html !== undefined) node.innerHTML = html;
  return node;
}

export function clear(node: Element): void {
  while (node.firstChild) node.removeChild(node.firstChild);
}

export function iconButton(name: IconName, label: string, cls = ''): HTMLButtonElement {
  const b = el('button', `icon-btn ${cls}`.trim());
  b.type = 'button';
  b.setAttribute('aria-label', label);
  b.title = label;
  b.innerHTML = icon(name);
  b.addEventListener('click', () => audio.play('ui'));
  return b;
}

export function starsMarkup(stars: StarSet | undefined, cls = ''): string {
  const s = stars ?? [false, false, false];
  return `<span class="stars ${cls}" aria-label="${s.filter(Boolean).length} de 3 estrelas">
    ${s.map((on) => `<span class="star ${on ? 'is-on' : ''}">${icon(on ? 'star' : 'starEmpty')}</span>`).join('')}
  </span>`;
}

export function starIcons(count: number, cls = ''): string {
  return `<span class="stars ${cls}" aria-hidden="true">
    ${[0, 1, 2].map((i) => `<span class="star ${i < count ? 'is-on' : ''}">${icon(i < count ? 'star' : 'starEmpty')}</span>`).join('')}
  </span>`;
}

export interface ModalAction {
  label: string;
  value: string;
  kind?: 'primary' | 'ghost' | 'danger';
}

export interface ModalOptions {
  title: string;
  body: string | HTMLElement;
  actions?: ModalAction[];
  onMount?: (panel: HTMLElement, close: (value: string) => void) => void;
  dismissValue?: string;
  wide?: boolean;
  sticker?: string;
  festive?: boolean;
}

let modalRoot: HTMLElement | null = null;

function ensureModalRoot(): HTMLElement {
  if (!modalRoot) {
    modalRoot = el('div', 'modal-root');
    document.body.appendChild(modalRoot);
  }
  return modalRoot;
}

export function modal(options: ModalOptions): Promise<string> {
  const root = ensureModalRoot();
  const previousFocus = document.activeElement as HTMLElement | null;
  const wrap = el('div', 'modal-wrap');
  const panel = el('section', `modal-panel ${options.wide ? 'is-wide' : ''}`.trim());
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-label', options.title);

  const close = (value: string) => {
    wrap.classList.add('is-closing');
    audio.play('close');
    window.setTimeout(() => {
      wrap.remove();
      previousFocus?.focus?.();
      resolve(value);
    }, 280);
  };

  let resolve!: (value: string) => void;
  const promise = new Promise<string>((r) => (resolve = r));

  panel.innerHTML = `
    <button class="modal-x" type="button" aria-label="Fechar">${icon('close')}</button>
    ${options.sticker ? `<div class="modal-sticker">${options.sticker}</div>` : ''}
    <h2 class="modal-title">${options.title}</h2>
    <div class="modal-body"></div>
    <div class="modal-actions"></div>
  `;
  const body = panel.querySelector('.modal-body') as HTMLElement;
  if (typeof options.body === 'string') body.innerHTML = options.body;
  else body.appendChild(options.body);

  const actions = panel.querySelector('.modal-actions') as HTMLElement;
  const list = options.actions ?? [{ label: 'Entendi', value: 'ok', kind: 'primary' }];
  for (const action of list) {
    const b = el('button', `btn btn-${action.kind ?? 'ghost'}`);
    b.type = 'button';
    b.textContent = action.label;
    b.addEventListener('click', () => close(action.value));
    actions.appendChild(b);
  }

  (panel.querySelector('.modal-x') as HTMLButtonElement).addEventListener('click', () =>
    close(options.dismissValue ?? 'dismiss'),
  );

  if (options.festive) {
    wrap.classList.add('is-festive');
    const splash = el('div', 'modal-splash');
    splash.setAttribute('aria-hidden', 'true');
    const colours = ['#c95d3f', '#e3a93c', '#5c7a4e', '#8fb8c9', '#8e4a63', '#f2c14e'];
    for (let i = 0; i < 28; i++) {
      const bit = el('span', i % 3 === 0 ? 'splash-star' : 'splash-bit');
      bit.style.left = `${4 + Math.random() * 92}%`;
      bit.style.background = colours[i % colours.length];
      bit.style.animationDelay = `${-Math.random() * 2.4}s`;
      bit.style.animationDuration = `${2.1 + Math.random() * 1.6}s`;
      bit.style.scale = `${0.7 + Math.random() * 0.9}`;
      splash.appendChild(bit);
    }
    wrap.appendChild(splash);
  }
  wrap.appendChild(panel);
  root.appendChild(wrap);
  requestAnimationFrame(() => {
    wrap.classList.add('is-open');
    const focusTarget = panel.querySelector<HTMLElement>('.btn-primary, button, [tabindex]');
    focusTarget?.focus();
  });

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close(options.dismissValue ?? 'dismiss');
    }
    if (e.key === 'Tab') {
      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'),
      ).filter((n) => !n.hasAttribute('disabled'));
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };
  document.addEventListener('keydown', onKey);
  wrap.addEventListener('click', (e) => {
    if (e.target === wrap) close(options.dismissValue ?? 'dismiss');
  });

  promise.finally(() => document.removeEventListener('keydown', onKey));
  options.onMount?.(panel, close);
  audio.play('open');
  return promise;
}

export function toast(message: string, kind: 'info' | 'ok' = 'info'): void {
  const root = ensureModalRoot();
  const node = el('div', `toast toast-${kind}`, message);
  root.appendChild(node);
  requestAnimationFrame(() => node.classList.add('is-in'));
  window.setTimeout(() => {
    node.classList.remove('is-in');
    window.setTimeout(() => node.remove(), 220);
  }, 2600);
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function shuffle<T>(items: T[]): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
