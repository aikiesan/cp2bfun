import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compareSectionWithApi } from '../../scripts/seo-audit.mjs';

const SITE = 'https://cp2b.unicamp.br';
const here = path.dirname(fileURLToPath(import.meta.url));
const robots = readFileSync(path.resolve(here, '../../public/robots.txt'), 'utf8');

describe('seo-audit: sitemap x API', () => {
  const locs = [
    `${SITE}/eventos`,
    `${SITE}/eventos/workshop-anual-2026`,
    `${SITE}/eventos/forum-2027`,
    `${SITE}/noticias/outra-secao`,
  ];

  // /eventos/workshop-anual-2026 é rota estática (ROUTES), não vem da API.
  it('does not flag a static route under /eventos as missing from the API', () => {
    const r = compareSectionWithApi({ locs, prefix: '/eventos', apiSlugs: ['forum-2027'], site: SITE });
    expect(r.notInApi).toEqual([]);
    expect(r.notInSitemap).toEqual([]);
  });

  it('does not flag an API event that reuses the static slug as missing from the sitemap', () => {
    const r = compareSectionWithApi({
      locs: [`${SITE}/eventos/forum-2027`],
      prefix: '/eventos',
      apiSlugs: ['forum-2027', 'workshop-anual-2026'],
      site: SITE,
    });
    expect(r.notInSitemap).toEqual([]);
  });

  it('still reports real mismatches', () => {
    const r = compareSectionWithApi({ locs, prefix: '/eventos', apiSlugs: ['novo-evento', null], site: SITE });
    expect(r.notInApi).toEqual(['forum-2027']);
    expect(r.notInSitemap).toEqual(['novo-evento']);
  });
});

describe('robots.txt', () => {
  const disallows = robots.split(/\r?\n/).filter((l) => l.startsWith('Disallow:')).map((l) => l.slice(9).trim());

  it('blocks the admin, the internal apps and the PILAR-2b crawl traps', () => {
    expect(disallows).toEqual(expect.arrayContaining([
      '/admin',
      '/arqueia/',
      '/data_biogas/',
      '/pilar2b/api/',
      '/pilar2b/*/login',
      '/pilar2b/*/proximity',
      '/pilar2b/*/map?*',
      '/pilar2b/*/calculator?*',
      '/pilar2b/*/compare?*',
    ]));
  });

  // share-image fica de fora: bloqueá-lo quebraria as prévias sociais (o
  // noindex vem do cabeçalho X-Robots-Tag). O site inteiro nunca é bloqueado.
  it('never blocks the whole site, the share images or the public PILAR-2b pages', () => {
    expect(disallows).not.toContain('/');
    expect(disallows.some((d) => d.includes('share-image'))).toBe(false);
    expect(disallows).not.toContain('/pilar2b/');
    expect(disallows.some((d) => /\/map$|\/calculator$|\/compare$/.test(d))).toBe(false);
  });

  it('lists both sitemaps', () => {
    expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
    expect(robots).toContain(`Sitemap: ${SITE}/pilar2b/sitemap.xml`);
  });
});
