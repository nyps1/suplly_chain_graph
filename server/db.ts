import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import type {
  Company,
  ComponentCategory,
  FullGraphDataset,
  Industry,
  ProductGeneration,
  ProductLine,
  SupplyEdge,
} from '../shared/types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const DB_PATH = process.env.SCG_DB_PATH || path.join(DATA_DIR, 'supply_chain.db');

let dbInstance: Database.Database | null = null;

export function getDb(): Database.Database {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  initSchema(db);
  dbInstance = db;
  return db;
}

export function initSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS industries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      parent_industry_id TEXT REFERENCES industries(id) ON DELETE SET NULL,
      color TEXT NOT NULL DEFAULT '#3B6E8C',
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS component_categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      stage_hint TEXT NOT NULL DEFAULT 'component'
        CHECK (stage_hint IN ('material','equipment','component','module','system','end_product')),
      description TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS companies (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      ticker TEXT NOT NULL DEFAULT '',
      market TEXT NOT NULL DEFAULT '',
      primary_industry_id TEXT NOT NULL REFERENCES industries(id) ON DELETE RESTRICT,
      health_status TEXT NOT NULL DEFAULT 'normal'
        CHECK (health_status IN ('normal','warning','disrupted','bankrupt')),
      status_reason TEXT NOT NULL DEFAULT '',
      status_updated_at TEXT NOT NULL DEFAULT '',
      financial_summary TEXT NOT NULL DEFAULT '',
      notes_md TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS company_secondary_industries (
      company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      industry_id TEXT NOT NULL REFERENCES industries(id) ON DELETE CASCADE,
      PRIMARY KEY (company_id, industry_id)
    );

    CREATE TABLE IF NOT EXISTS product_lines (
      id TEXT PRIMARY KEY,
      company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      component_category_id TEXT NOT NULL REFERENCES component_categories(id) ON DELETE RESTRICT,
      name TEXT NOT NULL,
      revenue_share_note TEXT NOT NULL DEFAULT '',
      notes_md TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS product_generations (
      id TEXT PRIMARY KEY,
      product_line_id TEXT NOT NULL REFERENCES product_lines(id) ON DELETE CASCADE,
      generation_name TEXT NOT NULL,
      generation_order INTEGER NOT NULL DEFAULT 1,
      prev_generation_id TEXT REFERENCES product_generations(id) ON DELETE SET NULL,
      spec_grade TEXT NOT NULL DEFAULT '',
      spec_tags TEXT NOT NULL DEFAULT '[]',
      lifecycle_status TEXT NOT NULL DEFAULT 'mass_production'
        CHECK (lifecycle_status IN ('rd','qualification','ramp','mass_production','eol','disrupted')),
      release_period TEXT NOT NULL DEFAULT '',
      notes_md TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS supply_edges (
      id TEXT PRIMARY KEY,
      from_product_gen_id TEXT NOT NULL REFERENCES product_generations(id) ON DELETE CASCADE,
      to_product_gen_id TEXT NOT NULL REFERENCES product_generations(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active','qualification','backup','disrupted','replaced','ended')),
      supply_role TEXT NOT NULL DEFAULT 'primary'
        CHECK (supply_role IN ('sole','primary','secondary','backup')),
      share_pct REAL,
      switching_difficulty TEXT NOT NULL DEFAULT 'medium'
        CHECK (switching_difficulty IN ('low','medium','high','critical')),
      qualification_months INTEGER,
      effective_from TEXT NOT NULL DEFAULT '',
      effective_to TEXT NOT NULL DEFAULT '',
      status_reason TEXT NOT NULL DEFAULT '',
      confidence TEXT NOT NULL DEFAULT 'confirmed'
        CHECK (confidence IN ('confirmed','likely','rumor')),
      source_url TEXT NOT NULL DEFAULT '',
      source_note TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      CHECK (from_product_gen_id != to_product_gen_id)
    );

    CREATE INDEX IF NOT EXISTS idx_industries_parent ON industries(parent_industry_id);
    CREATE INDEX IF NOT EXISTS idx_companies_primary_ind ON companies(primary_industry_id);
    CREATE INDEX IF NOT EXISTS idx_product_lines_company ON product_lines(company_id);
    CREATE INDEX IF NOT EXISTS idx_product_lines_category ON product_lines(component_category_id);
    CREATE INDEX IF NOT EXISTS idx_product_gens_line ON product_generations(product_line_id);
    CREATE INDEX IF NOT EXISTS idx_product_gens_spec ON product_generations(spec_grade);
    CREATE INDEX IF NOT EXISTS idx_supply_edges_from ON supply_edges(from_product_gen_id);
    CREATE INDEX IF NOT EXISTS idx_supply_edges_to ON supply_edges(to_product_gen_id);
    CREATE INDEX IF NOT EXISTS idx_supply_edges_status ON supply_edges(status);
  `);
}

function parseJsonArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return raw
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);
  }
}

export function getFullGraphDataset(db: Database.Database = getDb()): FullGraphDataset {
  const industries = db
    .prepare('SELECT * FROM industries ORDER BY sort_order ASC, name ASC')
    .all() as Industry[];

  const component_categories = db
    .prepare('SELECT * FROM component_categories ORDER BY name ASC')
    .all() as ComponentCategory[];

  const rawCompanies = db
    .prepare('SELECT * FROM companies ORDER BY name ASC')
    .all() as Array<Omit<Company, 'secondary_industry_ids'>>;

  const secRows = db
    .prepare('SELECT company_id, industry_id FROM company_secondary_industries')
    .all() as Array<{ company_id: string; industry_id: string }>;

  const secMap = new Map<string, string[]>();
  for (const row of secRows) {
    const list = secMap.get(row.company_id) ?? [];
    list.push(row.industry_id);
    secMap.set(row.company_id, list);
  }

  const companies: Company[] = rawCompanies.map((c) => ({
    ...c,
    secondary_industry_ids: secMap.get(c.id) ?? [],
  }));

  const product_lines = db
    .prepare('SELECT * FROM product_lines ORDER BY name ASC')
    .all() as ProductLine[];

  const rawGens = db
    .prepare('SELECT * FROM product_generations ORDER BY generation_order ASC, generation_name ASC')
    .all() as Array<Omit<ProductGeneration, 'spec_tags'> & { spec_tags: string }>;

  const product_generations: ProductGeneration[] = rawGens.map((g) => ({
    ...g,
    spec_tags: parseJsonArray(g.spec_tags),
  }));

  const supply_edges = db
    .prepare('SELECT * FROM supply_edges ORDER BY created_at ASC')
    .all() as SupplyEdge[];

  return {
    industries,
    component_categories,
    companies,
    product_lines,
    product_generations,
    supply_edges,
  };
}

export function clearAllTables(db: Database.Database): void {
  const run = db.transaction(() => {
    db.exec(`
      DELETE FROM supply_edges;
      DELETE FROM product_generations;
      DELETE FROM product_lines;
      DELETE FROM company_secondary_industries;
      DELETE FROM companies;
      DELETE FROM component_categories;
      DELETE FROM industries;
    `);
  });
  run();
}
