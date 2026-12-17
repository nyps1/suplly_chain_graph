import type Database from 'better-sqlite3';
import { clearAllTables, getDb } from './db.ts';
import { part1TechMaterials } from './seed/part1_tech.ts';
import { part2Systems } from './seed/part2_systems.ts';
import { part3PowerTradFin } from './seed/part3_power_trad_fin.ts';
import type { SeedBundle } from './seed/types.ts';

const SEED_BUNDLES: SeedBundle[] = [
  part1TechMaterials,
  part2Systems,
  part3PowerTradFin,
];

export function seedSampleData(
  db: Database.Database = getDb(),
  force = false,
): {
  seeded: boolean;
  counts?: {
    industries: number;
    categories: number;
    companies: number;
    lines: number;
    gens: number;
    edges: number;
  };
} {
  const existingCount = (
    db.prepare('SELECT COUNT(*) as cnt FROM industries').get() as { cnt: number }
  ).cnt;

  if (existingCount > 0 && !force) {
    return { seeded: false };
  }

  const industries = SEED_BUNDLES.flatMap((b) => b.industries);
  const categories = SEED_BUNDLES.flatMap((b) => b.categories);
  const companies = SEED_BUNDLES.flatMap((b) => b.companies);
  const lines = SEED_BUNDLES.flatMap((b) => b.lines);
  const gens = SEED_BUNDLES.flatMap((b) => b.gens);
  const edges = SEED_BUNDLES.flatMap((b) => b.edges);

  const industryIds = new Set(industries.map((i) => i.id));
  const categoryIds = new Set(categories.map((c) => c.id));
  const companyIds = new Set(companies.map((c) => c.id));
  const lineIds = new Set(lines.map((l) => l.id));
  const genIds = new Set(gens.map((g) => g.id));

  // Pre-flight referential integrity check before mutating SQLite
  for (const ind of industries) {
    if (ind.parent && !industryIds.has(ind.parent)) {
      throw new Error(`Invalid parent industry "${ind.parent}" on industry "${ind.id}"`);
    }
  }
  for (const co of companies) {
    if (!industryIds.has(co.primary)) {
      throw new Error(`Invalid primary industry "${co.primary}" on company "${co.id}"`);
    }
    for (const sec of co.secondary ?? []) {
      if (!industryIds.has(sec)) {
        throw new Error(`Invalid secondary industry "${sec}" on company "${co.id}"`);
      }
    }
  }
  for (const pl of lines) {
    if (!companyIds.has(pl.company)) {
      throw new Error(`Invalid company "${pl.company}" on product line "${pl.id}"`);
    }
    if (!categoryIds.has(pl.cat)) {
      throw new Error(`Invalid category "${pl.cat}" on product line "${pl.id}"`);
    }
  }
  for (const pg of gens) {
    if (!lineIds.has(pg.line)) {
      throw new Error(`Invalid product line "${pg.line}" on generation "${pg.id}"`);
    }
    if (pg.prev && !genIds.has(pg.prev)) {
      throw new Error(`Invalid prev generation "${pg.prev}" on generation "${pg.id}"`);
    }
  }
  for (const e of edges) {
    if (!genIds.has(e.from)) {
      throw new Error(`Invalid edge.from "${e.from}" on edge "${e.id}"`);
    }
    if (!genIds.has(e.to)) {
      throw new Error(`Invalid edge.to "${e.to}" on edge "${e.id}"`);
    }
  }

  const run = db.transaction(() => {
    clearAllTables(db);

    const insertIndustry = db.prepare(`
      INSERT INTO industries (id, name, parent_industry_id, color, description, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const ind of industries) {
      insertIndustry.run(ind.id, ind.name, ind.parent, ind.color, ind.desc, ind.order);
    }

    const insertCat = db.prepare(`
      INSERT INTO component_categories (id, name, stage_hint, description)
      VALUES (?, ?, ?, ?)
    `);
    for (const cat of categories) {
      insertCat.run(cat.id, cat.name, cat.stage, cat.desc);
    }

    const insertCompany = db.prepare(`
      INSERT INTO companies (
        id, name, ticker, market, primary_industry_id, health_status,
        status_reason, status_updated_at, financial_summary, notes_md
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertSecInd = db.prepare(`
      INSERT OR IGNORE INTO company_secondary_industries (company_id, industry_id) VALUES (?, ?)
    `);
    for (const c of companies) {
      insertCompany.run(
        c.id,
        c.name,
        c.ticker,
        c.market ?? 'TW',
        c.primary,
        c.health ?? 'normal',
        c.reason ?? '',
        '2026-12-17',
        c.fin,
        c.notes ?? '',
      );
      for (const sec of c.secondary ?? []) {
        if (sec !== c.primary) {
          insertSecInd.run(c.id, sec);
        }
      }
    }

    const insertLine = db.prepare(`
      INSERT INTO product_lines (id, company_id, component_category_id, name, revenue_share_note, notes_md)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const pl of lines) {
      insertLine.run(pl.id, pl.company, pl.cat, pl.name, pl.rev ?? '', pl.notes ?? '');
    }

    const insertGen = db.prepare(`
      INSERT INTO product_generations (
        id, product_line_id, generation_name, generation_order, prev_generation_id,
        spec_grade, spec_tags, lifecycle_status, release_period, notes_md
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const pg of gens) {
      insertGen.run(
        pg.id,
        pg.line,
        pg.name,
        pg.order ?? 1,
        pg.prev ?? null,
        pg.spec,
        JSON.stringify(pg.tags ?? []),
        pg.lifecycle ?? 'mass_production',
        pg.release ?? '量產',
        pg.notes ?? '',
      );
    }

    const insertEdge = db.prepare(`
      INSERT INTO supply_edges (
        id, from_product_gen_id, to_product_gen_id, status, supply_role, share_pct,
        switching_difficulty, qualification_months, effective_from, effective_to,
        status_reason, confidence, source_url, source_note, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const e of edges) {
      insertEdge.run(
        e.id,
        e.from,
        e.to,
        e.status ?? 'active',
        e.role ?? 'primary',
        e.share ?? null,
        e.diff ?? 'medium',
        e.qual ?? 4,
        e.effFrom ?? '2025-Q1',
        e.effTo ?? '',
        e.reason ?? '',
        e.conf ?? 'confirmed',
        '',
        e.source ?? '台股期貨供應鏈研究',
        e.notes ?? '',
      );
    }
  });

  run();
  return {
    seeded: true,
    counts: {
      industries: industries.length,
      categories: categories.length,
      companies: companies.length,
      lines: lines.length,
      gens: gens.length,
      edges: edges.length,
    },
  };
}

// Allow running `npm run seed` directly from CLI
const isDirectRun = process.argv[1]?.endsWith('seed.ts');
if (isDirectRun) {
  const result = seedSampleData(getDb(), true);
  console.log('Database seeded:', result);
}
