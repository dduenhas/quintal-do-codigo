import { describe, expect, it } from 'vitest';
import { scoreStars } from '../src/runtime/stars';

describe('estrelas', () => {
  it('dá as três estrelas quando vence, coleta tudo e cabe no orçamento', () => {
    expect(scoreStars('win', 2, 2, 3, 4)).toEqual([true, true, true]);
  });

  it('segura a estrela de bônus quando falta coleta', () => {
    expect(scoreStars('win', 1, 2, 2, 4)).toEqual([true, false, true]);
  });

  it('segura a estrela de orçamento quando usa blocos demais', () => {
    expect(scoreStars('win', 2, 2, 6, 4)).toEqual([true, true, false]);
  });

  it('não dá estrela sem vitória', () => {
    expect(scoreStars('crash', 2, 2, 1, 4)).toEqual([false, false, false]);
    expect(scoreStars('timeout', 0, 1, 3, 4)).toEqual([false, false, false]);
    expect(scoreStars('empty', 0, 0, 0, 3)).toEqual([false, false, false]);
  });

  it('conta o bônus como cumprido quando a fase não tem coleta', () => {
    expect(scoreStars('win', 0, 0, 1, 2)).toEqual([true, true, true]);
  });
});
