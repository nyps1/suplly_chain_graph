import type {
  Company,
  ComponentCategory,
  FullGraphDataset,
  Industry,
  ProductGeneration,
  ProductLine,
  SupplyEdge,
} from '../shared/types.ts';
import { part1TechMaterials } from './seed/part1_tech.ts';
import { part2Systems } from './seed/part2_systems.ts';
import { part3PowerTradFin } from './seed/part3_power_trad_fin.ts';
import { part4PqcCyber } from './seed/part4_pqc_cyber.ts';
import type { SeedBundle } from './seed/types.ts';

export const SEED_VERSION = '2026-12-23-v5-pqc-cyber-us';

const SEED_BUNDLES: SeedBundle[] = [
  part1TechMaterials,
  part2Systems,
  part3PowerTradFin,
  part4PqcCyber,
];

/**
 * Builds the validated 14-industry baseline supply chain dataset (TW + US stocks)
 * to seed into Firestore (`catalog_datasets` and new user `workspaces`).
 */
export function buildSeedDataset(): FullGraphDataset {
  const rawIndustries = SEED_BUNDLES.flatMap((b) => b.industries);
  const rawCategories = SEED_BUNDLES.flatMap((b) => b.categories);
  const rawCompanies = SEED_BUNDLES.flatMap((b) => b.companies);
  const rawLines = SEED_BUNDLES.flatMap((b) => b.lines);
  const rawGens = SEED_BUNDLES.flatMap((b) => b.gens);
  const rawEdges = SEED_BUNDLES.flatMap((b) => b.edges);

  const industryIds = new Set(rawIndustries.map((i) => i.id));
  const categoryIds = new Set(rawCategories.map((c) => c.id));
  const companyIds = new Set(rawCompanies.map((c) => c.id));
  const lineIds = new Set(rawLines.map((l) => l.id));
  const genIds = new Set(rawGens.map((g) => g.id));

  for (const ind of rawIndustries) {
    if (ind.parent && !industryIds.has(ind.parent)) {
      throw new Error(`Invalid parent industry "${ind.parent}" on industry "${ind.id}"`);
    }
  }
  for (const co of rawCompanies) {
    if (!industryIds.has(co.primary)) {
      throw new Error(`Invalid primary industry "${co.primary}" on company "${co.id}"`);
    }
    for (const sec of co.secondary ?? []) {
      if (!industryIds.has(sec)) {
        throw new Error(`Invalid secondary industry "${sec}" on company "${co.id}"`);
      }
    }
  }
  for (const pl of rawLines) {
    if (!companyIds.has(pl.company)) {
      throw new Error(`Invalid company "${pl.company}" on product line "${pl.id}"`);
    }
    if (!categoryIds.has(pl.cat)) {
      throw new Error(`Invalid category "${pl.cat}" on product line "${pl.id}"`);
    }
  }
  for (const pg of rawGens) {
    if (!lineIds.has(pg.line)) {
      throw new Error(`Invalid product line "${pg.line}" on generation "${pg.id}"`);
    }
    if (pg.prev && !genIds.has(pg.prev)) {
      throw new Error(`Invalid prev generation "${pg.prev}" on generation "${pg.id}"`);
    }
  }
  for (const e of rawEdges) {
    if (!genIds.has(e.from)) {
      throw new Error(`Invalid edge.from "${e.from}" on edge "${e.id}"`);
    }
    if (!genIds.has(e.to)) {
      throw new Error(`Invalid edge.to "${e.to}" on edge "${e.id}"`);
    }
  }

  const industries: Industry[] = rawIndustries
    .map((ind) => ({
      id: ind.id,
      name: ind.name,
      parent_industry_id: ind.parent,
      color: ind.color,
      description: ind.desc,
      sort_order: ind.order,
    }))
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name, 'zh-Hant'));

  const component_categories: ComponentCategory[] = rawCategories
    .map((cat) => ({
      id: cat.id,
      name: cat.name,
      stage_hint: cat.stage,
      description: cat.desc,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'zh-Hant'));

  const companies: Company[] = rawCompanies
    .map((c) => ({
      id: c.id,
      name: c.name,
      ticker: c.ticker,
      market: c.market ?? 'TW',
      primary_industry_id: c.primary,
      secondary_industry_ids: Array.from(
        new Set((c.secondary ?? []).filter((sec) => sec !== c.primary)),
      ),
      health_status: c.health ?? 'normal',
      status_reason: c.reason ?? '',
      status_updated_at: '2026-12-21',
      financial_summary: c.fin,
      notes_md: c.notes ?? '',
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'zh-Hant'));

  const product_lines: ProductLine[] = rawLines.map((pl) => ({
    id: pl.id,
    company_id: pl.company,
    component_category_id: pl.cat,
    name: pl.name,
    revenue_share_note: pl.rev ?? '',
    notes_md: pl.notes ?? '',
  }));

  const product_generations: ProductGeneration[] = rawGens.map((pg) => ({
    id: pg.id,
    product_line_id: pg.line,
    generation_name: pg.name,
    generation_order: pg.order ?? 1,
    prev_generation_id: pg.prev ?? null,
    spec_grade: pg.spec,
    spec_tags: pg.tags ?? [],
    lifecycle_status: pg.lifecycle ?? 'mass_production',
    release_period: pg.release ?? '量產',
    notes_md: pg.notes ?? '',
  }));

  const supply_edges: SupplyEdge[] = rawEdges.map((e) => ({
    id: e.id,
    from_product_gen_id: e.from,
    to_product_gen_id: e.to,
    status: e.status ?? 'active',
    supply_role: e.role ?? 'primary',
    share_pct: e.share ?? null,
    switching_difficulty: e.diff ?? 'medium',
    qualification_months: e.qual ?? 4,
    effective_from: e.effFrom ?? '2025-Q1',
    effective_to: e.effTo ?? '',
    status_reason: e.reason ?? '',
    confidence: e.conf ?? 'confirmed',
    source_url: '',
    source_note: e.source ?? '台股期貨供應鏈研究',
    notes: e.notes ?? '',
  }));

  return {
    industries,
    component_categories,
    companies,
    product_lines,
    product_generations,
    supply_edges,
  };
}
