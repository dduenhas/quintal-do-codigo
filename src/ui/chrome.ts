import { el, iconButton } from './ui';
import { openAccessibility } from '../screens/accessibility';
import { openPedagogy } from '../screens/pedagogy';
import { openSettings } from '../screens/settings';

export function screenTools(onReset: () => void, className = 'screen-tools'): HTMLElement {
  const group = el('div', className);
  const cap = iconButton('cap', 'Fundamentação pedagógica');
  cap.addEventListener('click', () => {
    void openPedagogy();
  });
  const access = iconButton('access', 'Acessibilidade');
  access.addEventListener('click', () => {
    void openAccessibility();
  });
  const gear = iconButton('gear', 'Ajustes');
  gear.addEventListener('click', () => {
    void openSettings(onReset);
  });
  group.append(cap, access, gear);
  return group;
}
