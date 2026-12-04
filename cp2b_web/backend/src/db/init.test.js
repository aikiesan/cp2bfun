import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import defaultInit, { initializeDatabase } from './init.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test('initializeDatabase exports are defined and functions', () => {
  assert.equal(typeof initializeDatabase, 'function');
  assert.equal(typeof defaultInit, 'function');
  assert.equal(initializeDatabase, defaultInit);
});

test('schema.sql and migrations exist and are readable', () => {
  const schemaPath = path.join(__dirname, 'schema.sql');
  assert.ok(fs.existsSync(schemaPath), 'schema.sql must exist');
  const schemaContent = fs.readFileSync(schemaPath, 'utf8');
  assert.ok(schemaContent.length > 0, 'schema.sql must not be empty');

  const migrationsDir = path.join(__dirname, 'migrations');
  assert.ok(fs.existsSync(migrationsDir), 'migrations directory must exist');
  const migrationFiles = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql'));
  assert.ok(migrationFiles.length > 0, 'at least one migration file must exist');

  // Verify all migration files are non-empty and readable
  for (const file of migrationFiles) {
    const filePath = path.join(migrationsDir, file);
    const content = fs.readFileSync(filePath, 'utf8');
    assert.ok(content.length > 0, `migration ${file} must not be empty`);
  }
});

test('059 seeds the II Workshop Anual idempotently and leaves its position to the admin', () => {
  const sql = fs.readFileSync(
    path.join(__dirname, 'migrations', '059_seed_workshop_anual_2026.sql'),
    'utf8'
  );
  // Same slug as the static page (src/data/workshop2026.js), so /eventos and
  // the SEO generator dedupe the row instead of showing it twice.
  assert.match(sql, /'workshop-anual-2026'/);
  // idx_events_slug is a partial unique index: a bare ON CONFLICT (slug)
  // fails with 42P10, so the guard must be NOT EXISTS.
  assert.match(sql, /WHERE NOT EXISTS \(SELECT 1 FROM events WHERE slug = 'workshop-anual-2026'\)/);
  assert.doesNotMatch(sql, /ON CONFLICT \(slug\)\s+DO/i);
  // Featuring is the team's choice in /admin, not the migration's.
  assert.doesNotMatch(sql, /featured_position\s*=\s*'[ABC]'/);
  assert.doesNotMatch(sql, /\n\s*'[ABC]'\s*\n/);
});
