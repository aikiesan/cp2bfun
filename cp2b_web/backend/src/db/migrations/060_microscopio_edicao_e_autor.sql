-- Migration 060: Microscópio ganha a etiqueta de edição e o box do autor.
--
-- A etiqueta de tipo continua no `badge` ("Artigo de Opinião"); a de edição
-- vem de `edition_number`, que o site exibe como "Edição N" / "Issue N" — um
-- número, para não haver "Edição 1", "edição 01" e "Ed. 1" convivendo.
--
-- O box do autor fica no rodapé do artigo, fora do corpo do texto: foto,
-- minibio (PT/EN) e o link do Lattes. O nome continua em `author`.
--
-- Idempotente.

ALTER TABLE microscopio ADD COLUMN IF NOT EXISTS edition_number INTEGER;
ALTER TABLE microscopio ADD COLUMN IF NOT EXISTS author_photo   TEXT;
ALTER TABLE microscopio ADD COLUMN IF NOT EXISTS author_bio_pt  TEXT;
ALTER TABLE microscopio ADD COLUMN IF NOT EXISTS author_bio_en  TEXT;
ALTER TABLE microscopio ADD COLUMN IF NOT EXISTS author_lattes  TEXT;
