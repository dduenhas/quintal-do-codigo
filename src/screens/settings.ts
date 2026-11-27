import { audio } from '../audio/engine';
import type { Settings } from '../app/store';
import { store } from '../app/store';
import { el, modal, toast } from '../ui/ui';

export function switchButton(label: string, on: boolean, onChange: (next: boolean) => void): HTMLButtonElement {
  const button = el('button', 'switch');
  button.type = 'button';
  button.setAttribute('role', 'switch');
  button.setAttribute('aria-checked', String(on));
  const text = el('span', 'switch-label');
  text.textContent = label;
  const knob = el('span', 'switch-knob');
  knob.setAttribute('aria-hidden', 'true');
  button.append(text, knob);
  button.addEventListener('click', () => {
    const next = button.getAttribute('aria-checked') !== 'true';
    button.setAttribute('aria-checked', String(next));
    audio.play('ui');
    onChange(next);
  });
  return button;
}

function applySetting(key: keyof Settings, value: boolean): void {
  store.updateSettings({ [key]: value });
  if (key === 'music') audio.setMusicEnabled(value);
}

export async function openSettings(onReset: () => void): Promise<void> {
  const settings = store.get().settings;
  const body = el('div', 'settings');
  body.append(
    switchButton('Efeitos sonoros', settings.sfx, (value) => applySetting('sfx', value)),
    switchButton('Música do quintal', settings.music, (value) => applySetting('music', value)),
  );

  const choice = await modal({
    title: 'Ajustes',
    body,
    actions: [
      { label: 'Apagar progresso', value: 'reset', kind: 'danger' },
      { label: 'Fechar', value: 'close', kind: 'primary' },
    ],
  });

  if (choice !== 'reset') return;

  const confirm = await modal({
    title: 'Apagar o quintal?',
    body: 'As estrelas e os programas somem. Os ajustes ficam.',
    actions: [
      { label: 'Apagar', value: 'yes', kind: 'danger' },
      { label: 'Cancelar', value: 'no', kind: 'ghost' },
    ],
  });
  if (confirm !== 'yes') return;
  store.resetProgress();
  audio.stopMusic();
  if (store.get().settings.music) audio.setMusicEnabled(true);
  toast('Progresso apagado.', 'ok');
  onReset();
}
