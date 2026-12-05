import { describe, it, expect } from 'vitest';
import { inTrlRange, inTrlExtension, formatTrlTag } from '../trl';
import { pageSeo } from '../../data/content';

describe('utils/trl', () => {
  const ppbioen = { min: 4, max: 5, focus: 5, extension: { level: 6, kind: 'conditional' } };
  const cp2bLab = { min: 3, max: 4, focus: 4, extension: { level: 5, kind: 'tangent' } };

  it('separa a faixa da extensão', () => {
    expect([3, 4, 5, 6].map((n) => inTrlRange(n, ppbioen))).toEqual([false, true, true, false]);
    expect([5, 6].map((n) => inTrlExtension(n, ppbioen))).toEqual([false, true]);
    expect(inTrlRange(3, null)).toBe(false);
    expect(inTrlExtension(3, null)).toBe(false);
  });

  it('formata o rótulo curto em pt e en', () => {
    expect(formatTrlTag(ppbioen, 'pt')).toBe('TRL 4–5 (6 condicional)');
    expect(formatTrlTag(cp2bLab, 'en')).toBe('TRL 3–4 (touches 5)');
    expect(formatTrlTag({ min: 2, max: 3 }, 'pt')).toBe('TRL 2–3');
    expect(formatTrlTag(null)).toBeNull();
  });
});

describe('SEO de /solucoes', () => {
  // O Google corta a descrição por volta de 155–160 caracteres.
  it.each(['pt', 'en'])('descrição em %s cabe no snippet', (lang) => {
    expect(pageSeo.solucoes[lang].description.length).toBeLessThanOrEqual(160);
  });
});
