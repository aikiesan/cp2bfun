-- Migration 059: II Workshop Anual CP2b na tabela events.
--
-- A página /eventos/workshop-anual-2026 é estática (src/data/workshop2026.js
-- + src/pages/Workshop2026.jsx), e por isso o evento não aparecia no seletor
-- de Destaques da Home do /admin, que lista só o que está em `events`. Esta
-- linha existe para que a comunicação possa destacá-lo em A, B ou C.
--
-- Conviver com a página estática não duplica nada: /eventos descarta o evento
-- da API com o mesmo slug (mergeStaticEvents), o App.jsx declara a rota
-- estática antes de /eventos/:slug, e generate-seo/seo-audit ignoram slugs que
-- já são rotas em ROUTES.
--
-- featured_position fica NULL: quem escolhe a posição é a equipe, no painel.
--
-- idx_events_slug é um índice único PARCIAL (WHERE slug IS NOT NULL), então
-- um ON CONFLICT (slug) sem o predicado daria 42P10. O NOT EXISTS deixa a
-- migration idempotente sem depender disso.

INSERT INTO events (
  slug, title_pt, title_en, description_pt, description_en,
  event_type, location, location_type, start_date, end_date,
  registration_url, image, organizer, status, featured_position
)
SELECT
  'workshop-anual-2026',
  'II Workshop Anual CP2b',
  '2nd CP2b Annual Workshop',
  'Encontro interno dos oito eixos: avanços de 2026, Oficina de Cursos 2027/2028 e planejamento integrado do Centro.',
  'Internal meeting of the eight axes: 2026 progress, the 2027/2028 Course Workshop and integrated planning for the Centre.',
  'workshop',
  'Auditório Jorge Tápia — IE / UNICAMP',
  'in-person',
  '2026-12-10 09:00:00',
  '2026-12-10 17:00:00',
  'https://docs.google.com/forms/d/e/1FAIpQLSeyZR9AKNSEsPk76yi-rrHd-oEs1WYAJ8jW5Ukgg3LfYoO4pQ/viewform',
  '/assets/workshop-2026/workshop-2025-capa.webp',
  'CP2b · NIPE/UNICAMP',
  'upcoming',
  NULL
WHERE NOT EXISTS (SELECT 1 FROM events WHERE slug = 'workshop-anual-2026');
