// Eventos com página própria no código, fora do painel (hoje, só o II
// Workshop Anual). Entram em /eventos e na lista pré-renderizada mesmo com a
// API vazia ou fora do ar; um evento da API com o mesmo slug é descartado,
// para o card não aparecer duas vezes.
import { workshop2026EventSummary } from './workshop2026.js';

export const STATIC_EVENTS = [workshop2026EventSummary];

export const mergeStaticEvents = (apiEvents) => {
  const staticSlugs = new Set(STATIC_EVENTS.map((e) => e.slug));
  const fromApi = (Array.isArray(apiEvents) ? apiEvents : []).filter((e) => !staticSlugs.has(e.slug));
  return [...fromApi, ...STATIC_EVENTS];
};
