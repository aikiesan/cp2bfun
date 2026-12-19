-- Migration 062: dá ao episódio de áudio do CP2b Talks #2 a mesma imagem do
-- vídeo do episódio.
--
-- O episódio está nos destaques da home, mas o podcast nunca gravava a coluna
-- `image` (o editor não tinha o campo), então o card aparecia sem foto. Usa a
-- miniatura do YouTube do vídeo correspondente em featured_videos.
--
-- Só preenche quando a imagem está vazia, então não sobrescreve uma escolha
-- feita depois no painel. Idempotente.

UPDATE podcast_episodes p
   SET image = v.thumbnail_url
  FROM (
    SELECT thumbnail_url
      FROM featured_videos
     WHERE title_pt ~* 'talks.*#\s*2(\D|$)'
       AND thumbnail_url IS NOT NULL
     ORDER BY active DESC, id DESC
     LIMIT 1
  ) v
 WHERE (p.image IS NULL OR p.image = '')
   AND p.title_pt ~* 'talks.*#\s*2(\D|$)';
