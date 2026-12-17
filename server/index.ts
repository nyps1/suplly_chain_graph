import cors from 'cors';
import express from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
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
import { getDb, getFullGraphDataset } from './db.ts';
import { seedSampleData } from './seed.ts';

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use((req, res, next) => {
  res.on('finish', () => {
    console.log(`[api] ${req.method} ${req.originalUrl} -> ${res.statusCode}`);
  });
  next();
});

// Initialize SQLite and seed sample data on first run
const db = getDb();
seedSampleData(db, false);

function slugId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(4).toString('hex')}`;
}

function paramId(raw: string | string[] | undefined): string {
  return Array.isArray(raw) ? raw[0] ?? '' : raw ?? '';
}

// --- Zod Schemas ---

const industrySchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().min(1, '請輸入產業名稱'),
  parent_industry_id: z.string().nullable().optional().default(null),
  color: z.string().optional().default('#3B6E8C'),
  description: z.string().optional().default(''),
  sort_order: z.number().int().optional().default(0),
});

const categorySchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().min(1, '請輸入零組件品類名稱'),
  stage_hint: z
    .enum(['material', 'equipment', 'component', 'module', 'system', 'end_product'])
    .optional()
    .default('component'),
  description: z.string().optional().default(''),
});

const companySchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().min(1, '請輸入公司名稱'),
  ticker: z.string().optional().default(''),
  market: z.enum(['TW', 'US', 'JP', 'KR', 'CN', 'EU', 'PRIVATE', '']).optional().default('TW'),
  primary_industry_id: z.string().min(1, '請選擇主歸屬產業'),
  secondary_industry_ids: z.array(z.string()).optional().default([]),
  health_status: z.enum(['normal', 'warning', 'disrupted', 'bankrupt']).optional().default('normal'),
  status_reason: z.string().optional().default(''),
  status_updated_at: z.string().optional().default(''),
  financial_summary: z.string().optional().default(''),
  notes_md: z.string().optional().default(''),
});

const productLineSchema = z.object({
  id: z.string().min(1).optional(),
  company_id: z.string().min(1, '請選擇所屬公司'),
  component_category_id: z.string().min(1, '請選擇標準零組件品類'),
  name: z.string().min(1, '請輸入產品線名稱'),
  revenue_share_note: z.string().optional().default(''),
  notes_md: z.string().optional().default(''),
});

const productGenSchema = z.object({
  id: z.string().min(1).optional(),
  product_line_id: z.string().min(1, '請選擇所屬產品線'),
  generation_name: z.string().min(1, '請輸入產品世代名稱'),
  generation_order: z.number().int().optional().default(1),
  prev_generation_id: z.string().nullable().optional().default(null),
  spec_grade: z.string().optional().default(''),
  spec_tags: z.array(z.string()).optional().default([]),
  lifecycle_status: z
    .enum(['rd', 'qualification', 'ramp', 'mass_production', 'eol', 'disrupted'])
    .optional()
    .default('mass_production'),
  release_period: z.string().optional().default(''),
  notes_md: z.string().optional().default(''),
});

const supplyEdgeSchema = z.object({
  id: z.string().min(1).optional(),
  from_product_gen_id: z.string().min(1, '請選擇上游供應商產品世代'),
  to_product_gen_id: z.string().min(1, '請選擇下游被供給產品世代'),
  status: z
    .enum(['active', 'qualification', 'backup', 'disrupted', 'replaced', 'ended'])
    .optional()
    .default('active'),
  supply_role: z.enum(['sole', 'primary', 'secondary', 'backup']).optional().default('primary'),
  share_pct: z.number().min(0).max(100).nullable().optional().default(null),
  switching_difficulty: z.enum(['low', 'medium', 'high', 'critical']).optional().default('medium'),
  qualification_months: z.number().int().min(0).nullable().optional().default(null),
  effective_from: z.string().optional().default(''),
  effective_to: z.string().optional().default(''),
  status_reason: z.string().optional().default(''),
  confidence: z.enum(['confirmed', 'likely', 'rumor']).optional().default('confirmed'),
  source_url: z.string().optional().default(''),
  source_note: z.string().optional().default(''),
  notes: z.string().optional().default(''),
});

// --- Health & Full Graph ---

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, db: 'sqlite' });
});

app.get('/api/graph', (_req, res) => {
  res.json(getFullGraphDataset(db));
});

app.post('/api/seed/reset', (_req, res) => {
  seedSampleData(db, true);
  res.json({ ok: true, dataset: getFullGraphDataset(db) });
});

// --- Industries CRUD ---

app.post('/api/industries', (req, res) => {
  const data = industrySchema.parse(req.body);
  const id = data.id || slugId('ind');
  db.prepare(`
    INSERT INTO industries (id, name, parent_industry_id, color, description, sort_order)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, data.name, data.parent_industry_id ?? null, data.color, data.description, data.sort_order);
  res.status(201).json({ id, ...data });
});

app.put('/api/industries/:id', (req, res) => {
  const id = paramId(req.params.id);
  const data = industrySchema.parse(req.body);
  if (data.parent_industry_id === id) {
    res.status(400).json({ error: '產業不可將自己設為上層產業' });
    return;
  }
  db.prepare(`
    UPDATE industries
    SET name = ?, parent_industry_id = ?, color = ?, description = ?, sort_order = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(data.name, data.parent_industry_id ?? null, data.color, data.description, data.sort_order, id);
  res.json({ id, ...data });
});

app.delete('/api/industries/:id', (req, res) => {
  const id = paramId(req.params.id);
  const compCount = (
    db.prepare('SELECT COUNT(*) as cnt FROM companies WHERE primary_industry_id = ?').get(id) as {
      cnt: number;
    }
  ).cnt;
  if (compCount > 0) {
    res.status(409).json({ error: `尚有 ${compCount} 家公司以此產業為主歸屬，請先移轉後再刪除` });
    return;
  }
  db.prepare('DELETE FROM industries WHERE id = ?').run(id);
  res.json({ deleted: id });
});

// --- Component Categories CRUD ---

app.post('/api/categories', (req, res) => {
  const data = categorySchema.parse(req.body);
  const id = data.id || slugId('cat');
  db.prepare(`
    INSERT INTO component_categories (id, name, stage_hint, description)
    VALUES (?, ?, ?, ?)
  `).run(id, data.name, data.stage_hint, data.description);
  res.status(201).json({ id, ...data });
});

app.put('/api/categories/:id', (req, res) => {
  const id = paramId(req.params.id);
  const data = categorySchema.parse(req.body);
  db.prepare(`
    UPDATE component_categories SET name = ?, stage_hint = ?, description = ? WHERE id = ?
  `).run(data.name, data.stage_hint, data.description, id);
  res.json({ id, ...data });
});

app.delete('/api/categories/:id', (req, res) => {
  const id = paramId(req.params.id);
  const lineCount = (
    db.prepare('SELECT COUNT(*) as cnt FROM product_lines WHERE component_category_id = ?').get(id) as {
      cnt: number;
    }
  ).cnt;
  if (lineCount > 0) {
    res.status(409).json({ error: `尚有 ${lineCount} 條產品線使用此品類，請先修改後再刪除` });
    return;
  }
  db.prepare('DELETE FROM component_categories WHERE id = ?').run(id);
  res.json({ deleted: id });
});

// --- Companies CRUD ---

app.post('/api/companies', (req, res) => {
  const data = companySchema.parse(req.body);
  const id = data.id || slugId('co');
  const save = db.transaction(() => {
    db.prepare(`
      INSERT INTO companies (
        id, name, ticker, market, primary_industry_id, health_status,
        status_reason, status_updated_at, financial_summary, notes_md
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      data.name,
      data.ticker,
      data.market,
      data.primary_industry_id,
      data.health_status,
      data.status_reason,
      data.status_updated_at || new Date().toISOString().slice(0, 10),
      data.financial_summary,
      data.notes_md,
    );
    const insSec = db.prepare(
      'INSERT OR IGNORE INTO company_secondary_industries (company_id, industry_id) VALUES (?, ?)',
    );
    for (const indId of data.secondary_industry_ids) {
      if (indId !== data.primary_industry_id) insSec.run(id, indId);
    }
  });
  save();
  res.status(201).json({ id, ...data });
});

app.put('/api/companies/:id', (req, res) => {
  const id = paramId(req.params.id);
  const data = companySchema.parse(req.body);
  const save = db.transaction(() => {
    db.prepare(`
      UPDATE companies SET
        name = ?, ticker = ?, market = ?, primary_industry_id = ?, health_status = ?,
        status_reason = ?, status_updated_at = ?, financial_summary = ?, notes_md = ?,
        updated_at = datetime('now')
      WHERE id = ?
    `).run(
      data.name,
      data.ticker,
      data.market,
      data.primary_industry_id,
      data.health_status,
      data.status_reason,
      data.status_updated_at || new Date().toISOString().slice(0, 10),
      data.financial_summary,
      data.notes_md,
      id,
    );
    db.prepare('DELETE FROM company_secondary_industries WHERE company_id = ?').run(id);
    const insSec = db.prepare(
      'INSERT OR IGNORE INTO company_secondary_industries (company_id, industry_id) VALUES (?, ?)',
    );
    for (const indId of data.secondary_industry_ids) {
      if (indId !== data.primary_industry_id) insSec.run(id, indId);
    }
  });
  save();
  res.json({ id, ...data });
});

app.delete('/api/companies/:id', (req, res) => {
  const id = paramId(req.params.id);
  db.prepare('DELETE FROM companies WHERE id = ?').run(id);
  res.json({ deleted: id });
});

// --- Product Lines CRUD ---

app.post('/api/product-lines', (req, res) => {
  const data = productLineSchema.parse(req.body);
  const id = data.id || slugId('pl');
  db.prepare(`
    INSERT INTO product_lines (id, company_id, component_category_id, name, revenue_share_note, notes_md)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, data.company_id, data.component_category_id, data.name, data.revenue_share_note, data.notes_md);
  res.status(201).json({ id, ...data });
});

app.put('/api/product-lines/:id', (req, res) => {
  const id = paramId(req.params.id);
  const data = productLineSchema.parse(req.body);
  db.prepare(`
    UPDATE product_lines SET
      company_id = ?, component_category_id = ?, name = ?, revenue_share_note = ?, notes_md = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `).run(data.company_id, data.component_category_id, data.name, data.revenue_share_note, data.notes_md, id);
  res.json({ id, ...data });
});

app.delete('/api/product-lines/:id', (req, res) => {
  const id = paramId(req.params.id);
  db.prepare('DELETE FROM product_lines WHERE id = ?').run(id);
  res.json({ deleted: id });
});

// --- Product Generations CRUD ---

app.post('/api/product-generations', (req, res) => {
  const data = productGenSchema.parse(req.body);
  const id = data.id || slugId('pg');
  db.prepare(`
    INSERT INTO product_generations (
      id, product_line_id, generation_name, generation_order, prev_generation_id,
      spec_grade, spec_tags, lifecycle_status, release_period, notes_md
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    data.product_line_id,
    data.generation_name,
    data.generation_order,
    data.prev_generation_id ?? null,
    data.spec_grade,
    JSON.stringify(data.spec_tags),
    data.lifecycle_status,
    data.release_period,
    data.notes_md,
  );
  res.status(201).json({ id, ...data });
});

app.put('/api/product-generations/:id', (req, res) => {
  const id = paramId(req.params.id);
  const data = productGenSchema.parse(req.body);
  if (data.prev_generation_id === id) {
    res.status(400).json({ error: '產品世代不可將自己設為上一代' });
    return;
  }
  db.prepare(`
    UPDATE product_generations SET
      product_line_id = ?, generation_name = ?, generation_order = ?, prev_generation_id = ?,
      spec_grade = ?, spec_tags = ?, lifecycle_status = ?, release_period = ?, notes_md = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `).run(
    data.product_line_id,
    data.generation_name,
    data.generation_order,
    data.prev_generation_id ?? null,
    data.spec_grade,
    JSON.stringify(data.spec_tags),
    data.lifecycle_status,
    data.release_period,
    data.notes_md,
    id,
  );
  res.json({ id, ...data });
});

app.delete('/api/product-generations/:id', (req, res) => {
  const id = paramId(req.params.id);
  db.prepare('DELETE FROM product_generations WHERE id = ?').run(id);
  res.json({ deleted: id });
});

// --- Supply Edges CRUD ---

app.post('/api/supply-edges', (req, res) => {
  const data = supplyEdgeSchema.parse(req.body);
  if (data.from_product_gen_id === data.to_product_gen_id) {
    res.status(400).json({ error: '供給起點與終點不可為相同產品世代' });
    return;
  }
  const id = data.id || slugId('edge');
  db.prepare(`
    INSERT INTO supply_edges (
      id, from_product_gen_id, to_product_gen_id, status, supply_role, share_pct,
      switching_difficulty, qualification_months, effective_from, effective_to,
      status_reason, confidence, source_url, source_note, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    data.from_product_gen_id,
    data.to_product_gen_id,
    data.status,
    data.supply_role,
    data.share_pct,
    data.switching_difficulty,
    data.qualification_months,
    data.effective_from,
    data.effective_to,
    data.status_reason,
    data.confidence,
    data.source_url,
    data.source_note,
    data.notes,
  );
  res.status(201).json({ id, ...data });
});

app.put('/api/supply-edges/:id', (req, res) => {
  const id = paramId(req.params.id);
  const data = supplyEdgeSchema.parse(req.body);
  if (data.from_product_gen_id === data.to_product_gen_id) {
    res.status(400).json({ error: '供給起點與終點不可為相同產品世代' });
    return;
  }
  db.prepare(`
    UPDATE supply_edges SET
      from_product_gen_id = ?, to_product_gen_id = ?, status = ?, supply_role = ?, share_pct = ?,
      switching_difficulty = ?, qualification_months = ?, effective_from = ?, effective_to = ?,
      status_reason = ?, confidence = ?, source_url = ?, source_note = ?, notes = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `).run(
    data.from_product_gen_id,
    data.to_product_gen_id,
    data.status,
    data.supply_role,
    data.share_pct,
    data.switching_difficulty,
    data.qualification_months,
    data.effective_from,
    data.effective_to,
    data.status_reason,
    data.confidence,
    data.source_url,
    data.source_note,
    data.notes,
    id,
  );
  res.json({ id, ...data });
});

app.delete('/api/supply-edges/:id', (req, res) => {
  const id = paramId(req.params.id);
  db.prepare('DELETE FROM supply_edges WHERE id = ?').run(id);
  res.json({ deleted: id });
});

// --- Analysis Endpoints ---

app.get('/api/analysis/tiers', (req, res) => {
  const targetType = req.query.targetType === 'company' ? 'company' : 'generation';
  const targetId = String(req.query.targetId || '');
  const includeInactive = req.query.includeInactive === 'true';
  if (!targetId) {
    res.status(400).json({ error: '缺少 targetId 參數' });
    return;
  }
  const result = computeDynamicTiers(getFullGraphDataset(db), targetType, targetId, includeInactive);
  res.json(result);
});

app.post('/api/analysis/disruption-simulate', (req, res) => {
  const schema = z.object({
    disruptedCompanyIds: z.array(z.string()).default([]),
    disruptedProductGenIds: z.array(z.string()).default([]),
    disruptedEdgeIds: z.array(z.string()).default([]),
    includeRealDisruptions: z.boolean().optional().default(true),
  });
  const body = schema.parse(req.body);
  const result = simulateDisruption(getFullGraphDataset(db), body);
  res.json(result);
});

app.get('/api/analysis/gen-diff', (req, res) => {
  const fromGenId = String(req.query.fromGenId || '');
  const toGenId = String(req.query.toGenId || '');
  if (!fromGenId || !toGenId) {
    res.status(400).json({ error: '請提供 fromGenId 與 toGenId' });
    return;
  }
  const diff = computeGenerationDiff(getFullGraphDataset(db), fromGenId, toGenId);
  if (!diff) {
    res.status(404).json({ error: '找不到指定的產品世代' });
    return;
  }
  res.json(diff);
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

app.get('/api/export/csv/:table', (req, res) => {
  const table = paramId(req.params.table) as CsvTableName;
  if (!VALID_CSV_TABLES.includes(table)) {
    res.status(400).json({ error: '不支援的資料表名稱' });
    return;
  }
  const csv = exportTableToCsv(db, table);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${table}.csv"`);
  res.send('\uFEFF' + csv);
});

app.get('/api/export/bundle', (_req, res) => {
  res.json({
    tables: exportAllTablesToCsvBundle(db),
    json: getFullGraphDataset(db),
  });
});

app.post('/api/import/csv/:table', (req, res) => {
  const table = paramId(req.params.table) as CsvTableName;
  if (!VALID_CSV_TABLES.includes(table)) {
    res.status(400).json({ error: '不支援的資料表名稱' });
    return;
  }
  const csvText = typeof req.body?.csv === 'string' ? req.body.csv : '';
  const result = importTableFromCsv(db, table, csvText);
  res.json(result);
});

// Error handler
app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    if (err instanceof z.ZodError) {
      res.status(400).json({
        error: '輸入欄位驗證失敗',
        details: err.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
      });
      return;
    }
    const msg = err instanceof Error ? err.message : '伺服器發生未預期錯誤';
    res.status(500).json({ error: msg });
  },
);

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Supply Chain Graph API running on http://127.0.0.1:${PORT}`);
});
