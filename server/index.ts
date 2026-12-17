import cors from 'cors';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import type {
  Company,
  ComponentCategory,
  FullGraphDataset,
  Industry,
  ProductGeneration,
  ProductLine,
  SupplyEdge,
} from '../shared/types.ts';
import {
  computeDynamicTiers,
  computeGenerationDiff,
  simulateDisruption,
} from './analysis.ts';
import {
  exportAllTablesToCsvBundle,
  exportTableToCsv,
  importTableFromCsv,
  type CsvTableName,
} from './csv.ts';
import {
  ensurePublicCatalog,
  getOrInitUserWorkspace,
  HttpError,
  optionalBearerHeader,
  resetUserWorkspace,
  saveUserWorkspace,
  verifyBearerHeader,
} from './firestoreStore.ts';

const app = express();
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use((req, res, next) => {
  res.on('finish', () => {
    if (req.originalUrl.startsWith('/api/')) {
      console.log(`[api] ${req.method} ${req.originalUrl} -> ${res.statusCode}`);
    }
  });
  next();
});

function slugId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(4).toString('hex')}`;
}

function paramId(raw: string | string[] | undefined): string {
  return Array.isArray(raw) ? raw[0] ?? '' : raw ?? '';
}

async function resolveReadableDataset(req: express.Request): Promise<FullGraphDataset> {
  const caller = await optionalBearerHeader(req.headers.authorization);
  if (caller) {
    return getOrInitUserWorkspace(caller);
  }
  return ensurePublicCatalog();
}

// --- Zod Schemas ---

const industrySchema = z.object({
  id: z.string().min(1).max(80).optional(),
  name: z.string().min(1, '請輸入產業名稱').max(120),
  parent_industry_id: z.string().nullable().optional().default(null),
  color: z.string().max(32).optional().default('#3B6E8C'),
  description: z.string().max(600).optional().default(''),
  sort_order: z.number().int().optional().default(0),
});

const categorySchema = z.object({
  id: z.string().min(1).max(80).optional(),
  name: z.string().min(1, '請輸入零組件品類名稱').max(120),
  stage_hint: z
    .enum(['material', 'equipment', 'component', 'module', 'system', 'end_product'])
    .optional()
    .default('component'),
  description: z.string().max(600).optional().default(''),
});

const companySchema = z.object({
  id: z.string().min(1).max(80).optional(),
  name: z.string().min(1, '請輸入公司名稱').max(120),
  ticker: z.string().max(40).optional().default(''),
  market: z.enum(['TW', 'US', 'JP', 'KR', 'CN', 'EU', 'PRIVATE', '']).optional().default('TW'),
  primary_industry_id: z.string().min(1, '請選擇主歸屬產業').max(80),
  secondary_industry_ids: z.array(z.string().max(80)).max(20).optional().default([]),
  health_status: z.enum(['normal', 'warning', 'disrupted', 'bankrupt']).optional().default('normal'),
  status_reason: z.string().max(600).optional().default(''),
  status_updated_at: z.string().max(40).optional().default(''),
  financial_summary: z.string().max(600).optional().default(''),
  notes_md: z.string().max(4000).optional().default(''),
});

const productLineSchema = z.object({
  id: z.string().min(1).max(80).optional(),
  company_id: z.string().min(1, '請選擇所屬公司').max(80),
  component_category_id: z.string().min(1, '請選擇標準零組件品類').max(80),
  name: z.string().min(1, '請輸入產品線名稱').max(160),
  revenue_share_note: z.string().max(200).optional().default(''),
  notes_md: z.string().max(2000).optional().default(''),
});

const productGenSchema = z.object({
  id: z.string().min(1).max(80).optional(),
  product_line_id: z.string().min(1, '請選擇所屬產品線').max(80),
  generation_name: z.string().min(1, '請輸入產品世代名稱').max(160),
  generation_order: z.number().int().optional().default(1),
  prev_generation_id: z.string().nullable().optional().default(null),
  spec_grade: z.string().max(80).optional().default(''),
  spec_tags: z.array(z.string().max(50)).max(20).optional().default([]),
  lifecycle_status: z
    .enum(['rd', 'qualification', 'ramp', 'mass_production', 'eol', 'disrupted'])
    .optional()
    .default('mass_production'),
  release_period: z.string().max(40).optional().default(''),
  notes_md: z.string().max(2000).optional().default(''),
});

const supplyEdgeSchema = z.object({
  id: z.string().min(1).max(80).optional(),
  from_product_gen_id: z.string().min(1, '請選擇上游供應商產品世代').max(80),
  to_product_gen_id: z.string().min(1, '請選擇下游被供給產品世代').max(80),
  status: z
    .enum(['active', 'qualification', 'backup', 'disrupted', 'replaced', 'ended'])
    .optional()
    .default('active'),
  supply_role: z.enum(['sole', 'primary', 'secondary', 'backup']).optional().default('primary'),
  share_pct: z.number().min(0).max(100).nullable().optional().default(null),
  switching_difficulty: z.enum(['low', 'medium', 'high', 'critical']).optional().default('medium'),
  qualification_months: z.number().int().min(0).nullable().optional().default(null),
  effective_from: z.string().max(40).optional().default(''),
  effective_to: z.string().max(40).optional().default(''),
  status_reason: z.string().max(600).optional().default(''),
  confidence: z.enum(['confirmed', 'likely', 'rumor']).optional().default('confirmed'),
  source_url: z.string().max(500).optional().default(''),
  source_note: z.string().max(300).optional().default(''),
  notes: z.string().max(2000).optional().default(''),
});

// --- Health & Full Graph ---

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/graph', async (req, res, next) => {
  try {
    const dataset = await resolveReadableDataset(req);
    res.json(dataset);
  } catch (err) {
    next(err);
  }
});

app.post('/api/seed/reset', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const dataset = await resetUserWorkspace(caller);
    res.json({ ok: true, dataset });
  } catch (err) {
    next(err);
  }
});

// --- Industries CRUD (Authenticated Owner Workspace) ---

app.post('/api/industries', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const data = industrySchema.parse(req.body);
    const ds = await getOrInitUserWorkspace(caller);
    const id = data.id || slugId('ind');
    const item: Industry = {
      id,
      name: data.name,
      parent_industry_id: data.parent_industry_id ?? null,
      color: data.color,
      description: data.description,
      sort_order: data.sort_order,
    };
    ds.industries.push(item);
    await saveUserWorkspace(caller, ds);
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

app.put('/api/industries/:id', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const id = paramId(req.params.id);
    const data = industrySchema.parse(req.body);
    if (data.parent_industry_id === id) {
      throw new HttpError(400, '產業不可將自己設為上層產業');
    }
    const ds = await getOrInitUserWorkspace(caller);
    const idx = ds.industries.findIndex((x) => x.id === id);
    if (idx < 0) throw new HttpError(404, '找不到指定產業');
    const item: Industry = {
      id,
      name: data.name,
      parent_industry_id: data.parent_industry_id ?? null,
      color: data.color,
      description: data.description,
      sort_order: data.sort_order,
    };
    ds.industries[idx] = item;
    await saveUserWorkspace(caller, ds);
    res.json(item);
  } catch (err) {
    next(err);
  }
});

app.delete('/api/industries/:id', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const id = paramId(req.params.id);
    const ds = await getOrInitUserWorkspace(caller);
    const compCount = ds.companies.filter((c) => c.primary_industry_id === id).length;
    if (compCount > 0) {
      throw new HttpError(409, `尚有 ${compCount} 家公司以此產業為主歸屬，請先移轉後再刪除`);
    }
    ds.industries = ds.industries
      .filter((i) => i.id !== id)
      .map((i) => (i.parent_industry_id === id ? { ...i, parent_industry_id: null } : i));
    ds.companies = ds.companies.map((c) => ({
      ...c,
      secondary_industry_ids: c.secondary_industry_ids.filter((s) => s !== id),
    }));
    await saveUserWorkspace(caller, ds);
    res.json({ deleted: id });
  } catch (err) {
    next(err);
  }
});

// --- Component Categories CRUD ---

app.post('/api/categories', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const data = categorySchema.parse(req.body);
    const ds = await getOrInitUserWorkspace(caller);
    const id = data.id || slugId('cat');
    const item: ComponentCategory = {
      id,
      name: data.name,
      stage_hint: data.stage_hint,
      description: data.description,
    };
    ds.component_categories.push(item);
    await saveUserWorkspace(caller, ds);
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

app.put('/api/categories/:id', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const id = paramId(req.params.id);
    const data = categorySchema.parse(req.body);
    const ds = await getOrInitUserWorkspace(caller);
    const idx = ds.component_categories.findIndex((x) => x.id === id);
    if (idx < 0) throw new HttpError(404, '找不到指定品類');
    const item: ComponentCategory = {
      id,
      name: data.name,
      stage_hint: data.stage_hint,
      description: data.description,
    };
    ds.component_categories[idx] = item;
    await saveUserWorkspace(caller, ds);
    res.json(item);
  } catch (err) {
    next(err);
  }
});

app.delete('/api/categories/:id', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const id = paramId(req.params.id);
    const ds = await getOrInitUserWorkspace(caller);
    const lineCount = ds.product_lines.filter((l) => l.component_category_id === id).length;
    if (lineCount > 0) {
      throw new HttpError(409, `尚有 ${lineCount} 條產品線使用此品類，請先修改後再刪除`);
    }
    ds.component_categories = ds.component_categories.filter((c) => c.id !== id);
    await saveUserWorkspace(caller, ds);
    res.json({ deleted: id });
  } catch (err) {
    next(err);
  }
});

// --- Companies CRUD ---

app.post('/api/companies', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const data = companySchema.parse(req.body);
    const ds = await getOrInitUserWorkspace(caller);
    const id = data.id || slugId('co');
    const item: Company = {
      id,
      name: data.name,
      ticker: data.ticker,
      market: data.market,
      primary_industry_id: data.primary_industry_id,
      secondary_industry_ids: Array.from(
        new Set(data.secondary_industry_ids.filter((s) => s !== data.primary_industry_id)),
      ),
      health_status: data.health_status,
      status_reason: data.status_reason,
      status_updated_at: data.status_updated_at || new Date().toISOString().slice(0, 10),
      financial_summary: data.financial_summary,
      notes_md: data.notes_md,
    };
    ds.companies.push(item);
    await saveUserWorkspace(caller, ds);
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

app.put('/api/companies/:id', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const id = paramId(req.params.id);
    const data = companySchema.parse(req.body);
    const ds = await getOrInitUserWorkspace(caller);
    const idx = ds.companies.findIndex((c) => c.id === id);
    if (idx < 0) throw new HttpError(404, '找不到指定公司');
    const item: Company = {
      id,
      name: data.name,
      ticker: data.ticker,
      market: data.market,
      primary_industry_id: data.primary_industry_id,
      secondary_industry_ids: Array.from(
        new Set(data.secondary_industry_ids.filter((s) => s !== data.primary_industry_id)),
      ),
      health_status: data.health_status,
      status_reason: data.status_reason,
      status_updated_at: data.status_updated_at || new Date().toISOString().slice(0, 10),
      financial_summary: data.financial_summary,
      notes_md: data.notes_md,
    };
    ds.companies[idx] = item;
    await saveUserWorkspace(caller, ds);
    res.json(item);
  } catch (err) {
    next(err);
  }
});

app.delete('/api/companies/:id', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const id = paramId(req.params.id);
    const ds = await getOrInitUserWorkspace(caller);
    const removedLineIds = new Set(
      ds.product_lines.filter((l) => l.company_id === id).map((l) => l.id),
    );
    const removedGenIds = new Set(
      ds.product_generations.filter((g) => removedLineIds.has(g.product_line_id)).map((g) => g.id),
    );
    ds.companies = ds.companies.filter((c) => c.id !== id);
    ds.product_lines = ds.product_lines.filter((l) => !removedLineIds.has(l.id));
    ds.product_generations = ds.product_generations
      .filter((g) => !removedGenIds.has(g.id))
      .map((g) =>
        g.prev_generation_id && removedGenIds.has(g.prev_generation_id)
          ? { ...g, prev_generation_id: null }
          : g,
      );
    ds.supply_edges = ds.supply_edges.filter(
      (e) => !removedGenIds.has(e.from_product_gen_id) && !removedGenIds.has(e.to_product_gen_id),
    );
    await saveUserWorkspace(caller, ds);
    res.json({ deleted: id });
  } catch (err) {
    next(err);
  }
});

// --- Product Lines CRUD ---

app.post('/api/product-lines', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const data = productLineSchema.parse(req.body);
    const ds = await getOrInitUserWorkspace(caller);
    const id = data.id || slugId('pl');
    const item: ProductLine = {
      id,
      company_id: data.company_id,
      component_category_id: data.component_category_id,
      name: data.name,
      revenue_share_note: data.revenue_share_note,
      notes_md: data.notes_md,
    };
    ds.product_lines.push(item);
    await saveUserWorkspace(caller, ds);
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

app.put('/api/product-lines/:id', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const id = paramId(req.params.id);
    const data = productLineSchema.parse(req.body);
    const ds = await getOrInitUserWorkspace(caller);
    const idx = ds.product_lines.findIndex((l) => l.id === id);
    if (idx < 0) throw new HttpError(404, '找不到指定產品線');
    const item: ProductLine = {
      id,
      company_id: data.company_id,
      component_category_id: data.component_category_id,
      name: data.name,
      revenue_share_note: data.revenue_share_note,
      notes_md: data.notes_md,
    };
    ds.product_lines[idx] = item;
    await saveUserWorkspace(caller, ds);
    res.json(item);
  } catch (err) {
    next(err);
  }
});

app.delete('/api/product-lines/:id', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const id = paramId(req.params.id);
    const ds = await getOrInitUserWorkspace(caller);
    const removedGenIds = new Set(
      ds.product_generations.filter((g) => g.product_line_id === id).map((g) => g.id),
    );
    ds.product_lines = ds.product_lines.filter((l) => l.id !== id);
    ds.product_generations = ds.product_generations
      .filter((g) => !removedGenIds.has(g.id))
      .map((g) =>
        g.prev_generation_id && removedGenIds.has(g.prev_generation_id)
          ? { ...g, prev_generation_id: null }
          : g,
      );
    ds.supply_edges = ds.supply_edges.filter(
      (e) => !removedGenIds.has(e.from_product_gen_id) && !removedGenIds.has(e.to_product_gen_id),
    );
    await saveUserWorkspace(caller, ds);
    res.json({ deleted: id });
  } catch (err) {
    next(err);
  }
});

// --- Product Generations CRUD ---

app.post('/api/product-generations', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const data = productGenSchema.parse(req.body);
    const ds = await getOrInitUserWorkspace(caller);
    const id = data.id || slugId('pg');
    const item: ProductGeneration = {
      id,
      product_line_id: data.product_line_id,
      generation_name: data.generation_name,
      generation_order: data.generation_order,
      prev_generation_id: data.prev_generation_id ?? null,
      spec_grade: data.spec_grade,
      spec_tags: data.spec_tags,
      lifecycle_status: data.lifecycle_status,
      release_period: data.release_period,
      notes_md: data.notes_md,
    };
    ds.product_generations.push(item);
    await saveUserWorkspace(caller, ds);
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

app.put('/api/product-generations/:id', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const id = paramId(req.params.id);
    const data = productGenSchema.parse(req.body);
    if (data.prev_generation_id === id) {
      throw new HttpError(400, '產品世代不可將自己設為上一代');
    }
    const ds = await getOrInitUserWorkspace(caller);
    const idx = ds.product_generations.findIndex((g) => g.id === id);
    if (idx < 0) throw new HttpError(404, '找不到指定產品世代');
    const item: ProductGeneration = {
      id,
      product_line_id: data.product_line_id,
      generation_name: data.generation_name,
      generation_order: data.generation_order,
      prev_generation_id: data.prev_generation_id ?? null,
      spec_grade: data.spec_grade,
      spec_tags: data.spec_tags,
      lifecycle_status: data.lifecycle_status,
      release_period: data.release_period,
      notes_md: data.notes_md,
    };
    ds.product_generations[idx] = item;
    await saveUserWorkspace(caller, ds);
    res.json(item);
  } catch (err) {
    next(err);
  }
});

app.delete('/api/product-generations/:id', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const id = paramId(req.params.id);
    const ds = await getOrInitUserWorkspace(caller);
    ds.product_generations = ds.product_generations
      .filter((g) => g.id !== id)
      .map((g) => (g.prev_generation_id === id ? { ...g, prev_generation_id: null } : g));
    ds.supply_edges = ds.supply_edges.filter(
      (e) => e.from_product_gen_id !== id && e.to_product_gen_id !== id,
    );
    await saveUserWorkspace(caller, ds);
    res.json({ deleted: id });
  } catch (err) {
    next(err);
  }
});

// --- Supply Edges CRUD ---

app.post('/api/supply-edges', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const data = supplyEdgeSchema.parse(req.body);
    if (data.from_product_gen_id === data.to_product_gen_id) {
      throw new HttpError(400, '供給起點與終點不可為相同產品世代');
    }
    const ds = await getOrInitUserWorkspace(caller);
    const id = data.id || slugId('edge');
    const item: SupplyEdge = {
      id,
      from_product_gen_id: data.from_product_gen_id,
      to_product_gen_id: data.to_product_gen_id,
      status: data.status,
      supply_role: data.supply_role,
      share_pct: data.share_pct,
      switching_difficulty: data.switching_difficulty,
      qualification_months: data.qualification_months,
      effective_from: data.effective_from,
      effective_to: data.effective_to,
      status_reason: data.status_reason,
      confidence: data.confidence,
      source_url: data.source_url,
      source_note: data.source_note,
      notes: data.notes,
    };
    ds.supply_edges.push(item);
    await saveUserWorkspace(caller, ds);
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

app.put('/api/supply-edges/:id', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const id = paramId(req.params.id);
    const data = supplyEdgeSchema.parse(req.body);
    if (data.from_product_gen_id === data.to_product_gen_id) {
      throw new HttpError(400, '供給起點與終點不可為相同產品世代');
    }
    const ds = await getOrInitUserWorkspace(caller);
    const idx = ds.supply_edges.findIndex((e) => e.id === id);
    if (idx < 0) throw new HttpError(404, '找不到指定供給連線');
    const item: SupplyEdge = {
      id,
      from_product_gen_id: data.from_product_gen_id,
      to_product_gen_id: data.to_product_gen_id,
      status: data.status,
      supply_role: data.supply_role,
      share_pct: data.share_pct,
      switching_difficulty: data.switching_difficulty,
      qualification_months: data.qualification_months,
      effective_from: data.effective_from,
      effective_to: data.effective_to,
      status_reason: data.status_reason,
      confidence: data.confidence,
      source_url: data.source_url,
      source_note: data.source_note,
      notes: data.notes,
    };
    ds.supply_edges[idx] = item;
    await saveUserWorkspace(caller, ds);
    res.json(item);
  } catch (err) {
    next(err);
  }
});

app.delete('/api/supply-edges/:id', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const id = paramId(req.params.id);
    const ds = await getOrInitUserWorkspace(caller);
    ds.supply_edges = ds.supply_edges.filter((e) => e.id !== id);
    await saveUserWorkspace(caller, ds);
    res.json({ deleted: id });
  } catch (err) {
    next(err);
  }
});

// --- Analysis Endpoints ---

app.get('/api/analysis/tiers', async (req, res, next) => {
  try {
    const targetType = req.query.targetType === 'company' ? 'company' : 'generation';
    const targetId = String(req.query.targetId || '');
    const includeInactive = req.query.includeInactive === 'true';
    if (!targetId) {
      throw new HttpError(400, '缺少 targetId 參數');
    }
    const ds = await resolveReadableDataset(req);
    const result = computeDynamicTiers(ds, targetType, targetId, includeInactive);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

app.post('/api/analysis/disruption-simulate', async (req, res, next) => {
  try {
    const schema = z.object({
      disruptedCompanyIds: z.array(z.string()).default([]),
      disruptedProductGenIds: z.array(z.string()).default([]),
      disruptedEdgeIds: z.array(z.string()).default([]),
      includeRealDisruptions: z.boolean().optional().default(true),
    });
    const body = schema.parse(req.body);
    const ds = await resolveReadableDataset(req);
    const result = simulateDisruption(ds, body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

app.get('/api/analysis/gen-diff', async (req, res, next) => {
  try {
    const fromGenId = String(req.query.fromGenId || '');
    const toGenId = String(req.query.toGenId || '');
    if (!fromGenId || !toGenId) {
      throw new HttpError(400, '請提供 fromGenId 與 toGenId');
    }
    const ds = await resolveReadableDataset(req);
    const diff = computeGenerationDiff(ds, fromGenId, toGenId);
    if (!diff) {
      throw new HttpError(404, '找不到指定的產品世代');
    }
    res.json(diff);
  } catch (err) {
    next(err);
  }
});

// --- CSV / Google Sheets Import & Export ---

const VALID_CSV_TABLES: CsvTableName[] = [
  'industries',
  'component_categories',
  'companies',
  'product_lines',
  'product_generations',
  'supply_edges',
];

app.get('/api/export/csv/:table', async (req, res, next) => {
  try {
    const table = paramId(req.params.table) as CsvTableName;
    if (!VALID_CSV_TABLES.includes(table)) {
      throw new HttpError(400, '不支援的資料表名稱');
    }
    const ds = await resolveReadableDataset(req);
    const csv = exportTableToCsv(ds, table);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${table}.csv"`);
    res.send('\uFEFF' + csv);
  } catch (err) {
    next(err);
  }
});

app.get('/api/export/bundle', async (req, res, next) => {
  try {
    const ds = await resolveReadableDataset(req);
    res.json({
      tables: exportAllTablesToCsvBundle(ds),
      json: ds,
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/import/csv/:table', async (req, res, next) => {
  try {
    const caller = await verifyBearerHeader(req.headers.authorization);
    const table = paramId(req.params.table) as CsvTableName;
    if (!VALID_CSV_TABLES.includes(table)) {
      throw new HttpError(400, '不支援的資料表名稱');
    }
    const csvText = typeof req.body?.csv === 'string' ? req.body.csv : '';
    const ds = await getOrInitUserWorkspace(caller);
    const result = importTableFromCsv(ds, table, csvText);
    if (result.upserted > 0) {
      await saveUserWorkspace(caller, result.dataset);
    }
    res.json({ upserted: result.upserted, errors: result.errors });
  } catch (err) {
    next(err);
  }
});

// --- Static Frontend Serving (Production / Cloud Run) ---

const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api/')) {
      res.sendFile(path.join(distDir, 'index.html'));
      return;
    }
    next();
  });
}

// --- Error Handler ---

app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    if (err instanceof HttpError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    if (err instanceof z.ZodError) {
      res.status(400).json({
        error: '輸入欄位驗證失敗',
        details: err.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
      });
      return;
    }
    const msg = err instanceof Error ? err.message : '伺服器發生未預期錯誤';
    console.error('[api error]', err);
    res.status(500).json({ error: msg });
  },
);

app.listen(PORT, HOST, () => {
  console.log(`Supply Chain Graph running on http://localhost:${PORT}`);
});
