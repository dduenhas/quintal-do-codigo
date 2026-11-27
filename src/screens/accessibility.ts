import { audio } from '../audio/engine';
import type { Settings } from '../app/store';
import { store } from '../app/store';
import { el, modal } from '../ui/ui';
import { switchButton } from './settings';

function apply(key: keyof Settings, value: boolean): void {
  store.updateSettings({ [key]: value });
  if (key === 'music') audio.setMusicEnabled(value);
}

export function openAccessibility(): Promise<string> {
  const settings = store.get().settings;
  const body = el('div', 'settings');
  const note = el('p', 'a11y-note');
  note.textContent =
    'As peças têm nome escrito, não só cor. O texto da casca muda na hora. O texto das peças aumenta quando você entra de novo na fase. Tudo fica gravado neste aparelho.';

  body.append(
    note,
    switchButton('Menos movimento', settings.reducedMotion, (value) => apply('reducedMotion', value)),
    switchButton('Texto maior', settings.largeText, (value) => apply('largeText', value)),
    switchButton('Botões maiores', settings.largeTargets, (value) => apply('largeTargets', value)),
    switchButton('Mais contraste', settings.highContrast, (value) => apply('highContrast', value)),
    switchButton('Letra sem enfeite', settings.plainType, (value) => apply('plainType', value)),
    switchButton('Ler as dicas em voz alta', settings.voice, (value) => apply('voice', value)),
    switchButton('Silenciar', !settings.sfx && !settings.music, (value) => {
      store.updateSettings({ sfx: !value, music: !value });
      audio.setMusicEnabled(!value);
    }),
  );

  return modal({
    title: 'Acessibilidade',
    body,
    actions: [{ label: 'Fechar', value: 'close', kind: 'primary' }],
  });
}
