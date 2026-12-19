-- Migration 061: registra /boletins no controle de manutenção de páginas e o
-- deixa fora do ar.
--
-- A comunicação não vai mais usar o formato de boletim; a página fica em
-- standby. Com a linha, o painel (Admin > Páginas) pode religá-la quando
-- quiser — e o ON CONFLICT faz com que a migração não a desligue de novo.
--
-- Num banco novo o runner adia este arquivo (42P01) até add_page_settings.sql
-- criar a tabela. Idempotente.

INSERT INTO page_settings (page_key, label, route_path, is_enabled) VALUES
  ('boletins', 'Boletins', '/boletins', FALSE)
ON CONFLICT (page_key) DO NOTHING;
