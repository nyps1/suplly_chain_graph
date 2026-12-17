import type {
  Company,
  ComponentCategory,
  FullGraphDataset,
  Industry,
  ProductGeneration,
  ProductLine,
  SupplyEdge,
} from '../shared/types.ts';

export type CsvTableName =
  | 'industries'
  | 'component_categories'
  | 'companies'
  | 'product_lines'
  | 'product_generations'
  | 'supply_edges';

const TABLE_COLUMNS: Record<CsvTableName, string[]> = {
  industries: ['id', 'name', 'parent_industry_id', 'color', 'description', 'sort_order'],
  component_categories: ['id', 'name', 'stage_hint', 'description'],
  companies: [
    'id',
    'name',
    'ticker',
    'market',
    'primary_industry_id',
    'secondary_industry_ids',
    'health_status',
    'status_reason',
    'status_updated_at',
    'financial_summary',
    'notes_md',
  ],
  product_lines: [
    'id',
    'company_id',
    'component_category_id',
    'name',
    'revenue_share_note',
    'notes_md',
  ],
  product_generations: [
    'id',
    'product_line_id',
    'generation_name',
    'generation_order',
    'prev_generation_id',
    'spec_grade',
    'spec_tags',
    'lifecycle_status',
    'release_period',
    'notes_md',
  ],
  supply_edges: [
    'id',
    'from_product_gen_id',
    'to_product_gen_id',
    'status',
    'supply_role',
    'share_pct',
    'switching_difficulty',
    'qualification_months',
    'effective_from',
    'effective_to',
    'status_reason',
    'confidence',
    'source_url',
    'source_note',
    'notes',
  ],
};

function escapeCsvCell(val: unknown): string {
  if (val === null || val === undefined) return '';
  const str = Array.isArray(val) ? val.join('|') : String(val);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function serializeRowsToCsv(columns: string[], rows: Array<Record<string, unknown>>): string {
  const header = columns.join(',');
  const lines = rows.map((row) => columns.map((col) => escapeCsvCell(row[col])).join(','));
  return [header, ...lines].join('\n');
}

export function exportTableToCsv(dataset: FullGraphDataset, table: CsvTableName): string {
  const columns = TABLE_COLUMNS[table];
  const rows = dataset[table] as unknown as Array<Record<string, unknown>>;
  return serializeRowsToCsv(columns, rows);
}

export function exportAllTablesToCsvBundle(dataset: FullGraphDataset): Record<CsvTableName, string> {
  return {
    industries: exportTableToCsv(dataset, 'industries'),
    component_categories: exportTableToCsv(dataset, 'component_categories'),
    companies: exportTableToCsv(dataset, 'companies'),
    product_lines: exportTableToCsv(dataset, 'product_lines'),
    product_generations: exportTableToCsv(dataset, 'product_generations'),
    supply_edges: exportTableToCsv(dataset, 'supply_edges'),
  };
}

/**
 * RFC-4180 compliant CSV/TSV parser (auto-detects tab delimiter for direct Google Sheets paste).
 */
export function parseDelimitedText(text: string): Array<Record<string, string>> {
  const cleaned = text.replace(/^\uFEFF/, '').trim();
  if (!cleaned) return [];

  const firstLine = cleaned.split(/\r?\n/)[0] ?? '';
  const delimiter = firstLine.includes('\t') && !firstLine.includes(',') ? '\t' : ',';

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  rows.push(row);

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  const records: Array<Record<string, string>> = [];

  for (let r = 1; r < rows.length; r++) {
    const cols = rows[r];
    if (cols.every((c) => c.trim() === '')) continue;
    const obj: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = (cols[c] ?? '').trim();
    }
    records.push(obj);
  }
  return records;
}

function nullableStr(val: string | undefined): string | null {
  if (!val || val.trim() === '') return null;
  return val.trim();
}

function nullableNum(val: string | undefined): number | null {
  if (!val || val.trim() === '') return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

function upsertById<T extends { id: string }>(list: T[], item: T): T[] {
  const idx = list.findIndex((x) => x.id === item.id);
  if (idx >= 0) {
    const next = [...list];
    next[idx] = item;
    return next;
  }
  return [...list, item];
}

export function importTableFromCsv(
  dataset: FullGraphDataset,
  table: CsvTableName,
  csvText: string,
): { dataset: FullGraphDataset; upserted: number; errors: string[] } {
  const records = parseDelimitedText(csvText);
  if (records.length === 0) {
    return { dataset, upserted: 0, errors: ['CSV / TSV 內容為空或缺少資料列'] };
  }

  const next: FullGraphDataset = {
    industries: [...dataset.industries],
    component_categories: [...dataset.component_categories],
    companies: [...dataset.companies],
    product_lines: [...dataset.product_lines],
    product_generations: [...dataset.product_generations],
    supply_edges: [...dataset.supply_edges],
  };

  const errors: string[] = [];
  let upserted = 0;

  for (let idx = 0; idx < records.length; idx++) {
    const r = records[idx];
    const rowNum = idx + 2;
    try {
      if (!r.id) throw new Error('缺少必填欄位 id');

      if (table === 'industries') {
        const item: Industry = {
          id: r.id,
          name: r.name || r.id,
          parent_industry_id: nullableStr(r.parent_industry_id),
          color: r.color || '#3B6E8C',
          description: r.description || '',
          sort_order: Number(r.sort_order || 0),
        };
        next.industries = upsertById(next.industries, item);
      } else if (table === 'component_categories') {
        const item: ComponentCategory = {
          id: r.id,
          name: r.name || r.id,
          stage_hint: (r.stage_hint || 'component') as ComponentCategory['stage_hint'],
          description: r.description || '',
        };
        next.component_categories = upsertById(next.component_categories, item);
      } else if (table === 'companies') {
        if (!r.primary_industry_id) throw new Error('缺少必填欄位 primary_industry_id');
        const secIds = (r.secondary_industry_ids || '')
          .split('|')
          .map((s) => s.trim())
          .filter((s) => s && s !== r.primary_industry_id);
        const item: Company = {
          id: r.id,
          name: r.name || r.id,
          ticker: r.ticker || '',
          market: (r.market || 'TW') as Company['market'],
          primary_industry_id: r.primary_industry_id,
          secondary_industry_ids: Array.from(new Set(secIds)),
          health_status: (r.health_status || 'normal') as Company['health_status'],
          status_reason: r.status_reason || '',
          status_updated_at: r.status_updated_at || new Date().toISOString().slice(0, 10),
          financial_summary: r.financial_summary || '',
          notes_md: r.notes_md || '',
        };
        next.companies = upsertById(next.companies, item);
      } else if (table === 'product_lines') {
        if (!r.company_id || !r.component_category_id) {
          throw new Error('缺少必填欄位 company_id 或 component_category_id');
        }
        const item: ProductLine = {
          id: r.id,
          company_id: r.company_id,
          component_category_id: r.component_category_id,
          name: r.name || r.id,
          revenue_share_note: r.revenue_share_note || '',
          notes_md: r.notes_md || '',
        };
        next.product_lines = upsertById(next.product_lines, item);
      } else if (table === 'product_generations') {
        if (!r.product_line_id) throw new Error('缺少必填欄位 product_line_id');
        const tagsArr = (r.spec_tags || '')
          .split('|')
          .map((s) => s.trim())
          .filter(Boolean);
        const item: ProductGeneration = {
          id: r.id,
          product_line_id: r.product_line_id,
          generation_name: r.generation_name || r.id,
          generation_order: Number(r.generation_order || 1),
          prev_generation_id: nullableStr(r.prev_generation_id),
          spec_grade: r.spec_grade || '',
          spec_tags: tagsArr,
          lifecycle_status: (r.lifecycle_status || 'mass_production') as ProductGeneration['lifecycle_status'],
          release_period: r.release_period || '',
          notes_md: r.notes_md || '',
        };
        next.product_generations = upsertById(next.product_generations, item);
      } else if (table === 'supply_edges') {
        if (!r.from_product_gen_id || !r.to_product_gen_id) {
          throw new Error('缺少必填欄位 from_product_gen_id 或 to_product_gen_id');
        }
        if (r.from_product_gen_id === r.to_product_gen_id) {
          throw new Error('供給起點與終點不可相同');
        }
        const item: SupplyEdge = {
          id: r.id,
          from_product_gen_id: r.from_product_gen_id,
          to_product_gen_id: r.to_product_gen_id,
          status: (r.status || 'active') as SupplyEdge['status'],
          supply_role: (r.supply_role || 'primary') as SupplyEdge['supply_role'],
          share_pct: nullableNum(r.share_pct),
          switching_difficulty: (r.switching_difficulty || 'medium') as SupplyEdge['switching_difficulty'],
          qualification_months: nullableNum(r.qualification_months),
          effective_from: r.effective_from || '',
          effective_to: r.effective_to || '',
          status_reason: r.status_reason || '',
          confidence: (r.confidence || 'confirmed') as SupplyEdge['confidence'],
          source_url: r.source_url || '',
          source_note: r.source_note || '',
          notes: r.notes || '',
        };
        next.supply_edges = upsertById(next.supply_edges, item);
      }
      upserted++;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`第 ${rowNum} 列 (${r.id || '無ID'}): ${msg}`);
    }
  }

  return { dataset: next, upserted, errors };
}
