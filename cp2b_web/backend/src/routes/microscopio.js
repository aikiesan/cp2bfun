import { Router } from 'express';
import pool from '../db/connection.js';

const router = Router();

const slugTaken = async (slug) =>
  (await pool.query('SELECT 1 FROM microscopio WHERE slug = $1 LIMIT 1', [slug])).rowCount > 0;

// edition_number chega do formulário como texto ('' = sem edição). Devolve
// null para vazio ou inválido, e o inteiro caso contrário.
const parseEdition = (value) => {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number.parseInt(value, 10);
  return Number.isInteger(n) && n > 0 ? n : null;
};

// Get all microscopio articles
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, slug, title_pt, title_en, description_pt, description_en,
              image, image_position, badge, badge_color, date_display, published_at, created_at,
              author, tags, edition_number
       FROM microscopio
       ORDER BY published_at DESC NULLS LAST, created_at DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching microscopio articles:', error);
    res.status(500).json({ error: 'Failed to fetch microscopio articles' });
  }
});

// Get single microscopio article by slug
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const result = await pool.query(
      `SELECT * FROM microscopio WHERE slug = $1`,
      [slug]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Article not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching microscopio article:', error);
    res.status(500).json({ error: 'Failed to fetch microscopio article' });
  }
});

// Create microscopio article
router.post('/', async (req, res) => {
  try {
    const {
      slug, title_pt, title_en, description_pt, description_en,
      content_pt, content_en, image, image_position, badge, badge_color,
      date_display, published_at, author, image_caption_pt, image_caption_en, tags,
      edition_number, author_photo, author_bio_pt, author_bio_en, author_lattes
    } = req.body;

    if (!slug || !title_pt) {
      return res.status(400).json({ error: 'slug and title_pt are required' });
    }

    // A coluna não tem índice único em todo banco (ver migração 053): sem
    // esta checagem um segundo artigo com o mesmo slug era criado, e editar
    // ou apagar um deles atingia os dois.
    if (await slugTaken(slug)) {
      return res.status(400).json({ error: 'An article with this slug already exists' });
    }

    const result = await pool.query(
      `INSERT INTO microscopio (slug, title_pt, title_en, description_pt, description_en,
                           content_pt, content_en, image, image_position, badge, badge_color,
                           date_display, published_at, author, image_caption_pt, image_caption_en, tags,
                           edition_number, author_photo, author_bio_pt, author_bio_en, author_lattes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17,
               $18, $19, $20, $21, $22)
       RETURNING *`,
      [slug, title_pt, title_en, description_pt, description_en,
       content_pt, content_en, image, image_position || 'center center', badge, badge_color || 'primary',
       date_display, published_at, author, image_caption_pt, image_caption_en, tags,
       parseEdition(edition_number), author_photo || null, author_bio_pt || null, author_bio_en || null,
       author_lattes || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating microscopio article:', error);
    if (error.code === '23505') {
      return res.status(400).json({ error: 'An article with this slug already exists' });
    }
    res.status(500).json({ error: 'Failed to create microscopio article' });
  }
});

// Update microscopio article
router.put('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const {
      title_pt, title_en, description_pt, description_en,
      content_pt, content_en, image, image_position, badge, badge_color,
      date_display, published_at, author, image_caption_pt, image_caption_en, tags,
      author_photo, author_bio_pt, author_bio_en, author_lattes,
      new_slug
    } = req.body;

    // A edição precisa poder ser apagada, e COALESCE manteria o valor antigo:
    // só toca a coluna quando o campo veio no corpo.
    const hasEdition = Object.prototype.hasOwnProperty.call(req.body, 'edition_number');

    if (new_slug && new_slug !== slug && await slugTaken(new_slug)) {
      return res.status(400).json({ error: 'An article with this slug already exists' });
    }

    const result = await pool.query(
      `UPDATE microscopio SET
         slug = COALESCE($1, slug),
         title_pt = COALESCE($2, title_pt),
         title_en = COALESCE($3, title_en),
         description_pt = COALESCE($4, description_pt),
         description_en = COALESCE($5, description_en),
         content_pt = COALESCE($6, content_pt),
         content_en = COALESCE($7, content_en),
         image = COALESCE($8, image),
         image_position = COALESCE($9, image_position),
         badge = COALESCE($10, badge),
         badge_color = COALESCE($11, badge_color),
         date_display = COALESCE($12, date_display),
         published_at = COALESCE($13, published_at),
         author = COALESCE($15, author),
         image_caption_pt = COALESCE($16, image_caption_pt),
         image_caption_en = COALESCE($17, image_caption_en),
         tags = COALESCE($18, tags),
         edition_number = CASE WHEN $19::boolean THEN $20::integer ELSE edition_number END,
         author_photo = COALESCE($21, author_photo),
         author_bio_pt = COALESCE($22, author_bio_pt),
         author_bio_en = COALESCE($23, author_bio_en),
         author_lattes = COALESCE($24, author_lattes),
         updated_at = NOW()
       WHERE slug = $14
       RETURNING *`,
      [new_slug, title_pt, title_en, description_pt, description_en,
       content_pt, content_en, image, image_position, badge, badge_color,
       date_display, published_at, slug, author, image_caption_pt, image_caption_en, tags,
       hasEdition, hasEdition ? parseEdition(req.body.edition_number) : null,
       author_photo, author_bio_pt, author_bio_en, author_lattes]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Article not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating microscopio article:', error);
    if (error.code === '23505') {
      return res.status(400).json({ error: 'An article with this slug already exists' });
    }
    res.status(500).json({ error: 'Failed to update microscopio article' });
  }
});

// Delete microscopio article
router.delete('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const result = await pool.query(
      'DELETE FROM microscopio WHERE slug = $1 RETURNING id',
      [slug]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Article not found' });
    }

    res.json({ message: 'Article deleted successfully' });
  } catch (error) {
    console.error('Error deleting microscopio article:', error);
    res.status(500).json({ error: 'Failed to delete microscopio article' });
  }
});

export default router;
