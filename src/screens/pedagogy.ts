import { pedagogyLead, pedagogyLimit, skillLinks } from '../content/pedagogy';
import { el, modal } from '../ui/ui';

function pedagogyBody(): HTMLElement {
  const body = el('div', 'pedagogy');
  const lead = el('p', 'pedagogy-lead');
  lead.textContent = pedagogyLead;

  const list = el('ul', 'pedagogy-list');
  for (const link of skillLinks) {
    const item = el('li');
    const where = el('strong', 'pedagogy-where');
    where.textContent = link.where;
    const codes = el('span', 'pedagogy-codes');
    codes.textContent = link.codes;
    const note = el('span', 'pedagogy-note');
    note.textContent = link.note;
    item.append(where, codes, note);
    list.append(item);
  }

  const limit = el('p', 'pedagogy-limit');
  limit.textContent = pedagogyLimit;
  body.append(lead, list, limit);
  return body;
}

export function openPedagogy(): Promise<string> {
  return modal({
    title: 'Por que este quintal',
    body: pedagogyBody(),
    wide: true,
    actions: [{ label: 'Fechar', value: 'close', kind: 'primary' }],
  });
}
