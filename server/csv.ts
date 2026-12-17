import type Database from 'better-sqlite3';
import { getFullGraphDataset } from './db.ts';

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

export function exportTableToCsv(db: Database.Database, table: CsvTableName): string {
  const dataset = getFullGraphDataset(db);
  const columns = TABLE_COLUMNS[table];
  const rows = dataset[table] as unknown as Array<Record<string, unknown>>;
  return serializeRowsToCsv(columns, rows);
}

export function exportAllTablesToCsvBundle(db: Database.Database): Record<CsvTableName, string> {
  return {
    industries: exportTableToCsv(db, 'industries'),
    component_categories: exportTableToCsv(db, 'component_categories'),
    companies: exportTableToCsv(db, 'companies'),
    product_lines: exportTableToCsv(db, 'product_lines'),
    product_generations: exportTableToCsv(db, 'product_generations'),
    supply_edges: exportTableToCsv(db, 'supply_edges'),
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

export function importTableFromCsv(
  db: Database.Database,
  table: CsvTableName,
  csvText: string,
): { upserted: number; errors: string[] } {
  const records = parseDelimitedText(csvText);
  if (records.length === 0) {
    return { upserted: 0, errors: ['CSV / TSV 內容為空或缺少資料列'] };
  }

  const errors: string[] = [];
  let upserted = 0;

  const run = db.transaction(() => {
    for (let idx = 0; idx < records.length; idx++) {
      const r = records[idx];
      const rowNum = idx + 2;
      try {
        if (!r.id) throw new Error('缺少必填欄位 id');

        if (table === 'industries') {
          db.prepare(`
            INSERT INTO industries (id, name, parent_industry_id, color, description, sort_order, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
            ON CONFLICT(id) DO UPDATE SET
              name = excluded.name,
              parent_industry_id = excluded.parent_industry_id,
              color = excluded.color,
              description = excluded.description,
              sort_order = excluded.sort_order,
              updated_at = datetime('now')
          `).run(
            r.id,
            r.name || r.id,
            nullableStr(r.parent_industry_id),
            r.color || '#3B6E8C',
            r.description || '',
            Number(r.sort_order || 0),
          );
        } else if (table === 'component_categories') {
          db.prepare(`
            INSERT INTO component_categories (id, name, stage_hint, description)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              name = excluded.name,
              stage_hint = excluded.stage_hint,
              description = excluded.description
          `).run(r.id, r.name || r.id, r.stage_hint || 'component', r.description || '');
        } else if (table === 'companies') {
          db.prepare(`
            INSERT INTO companies (
              id, name, ticker, market, primary_industry_id, health_status,
              status_reason, status_updated_at, financial_summary, notes_md, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
            ON CONFLICT(id) DO UPDATE SET
              name = excluded.name,
              ticker = excluded.ticker,
              market = excluded.market,
              primary_industry_id = excluded.primary_industry_id,
              health_status = excluded.health_status,
              status_reason = excluded.status_reason,
              status_updated_at = excluded.status_updated_at,
              financial_summary = excluded.financial_summary,
              notes_md = excluded.notes_md,
              updated_at = datetime('now')
          `).run(
            r.id,
            r.name || r.id,
            r.ticker || '',
            r.market || '',
            r.primary_industry_id,
            r.health_status || 'normal',
            r.status_reason || '',
            r.status_updated_at || '',
            r.financial_summary || '',
            r.notes_md || '',
          );

          if (r.secondary_industry_ids !== undefined) {
            db.prepare('DELETE FROM company_secondary_industries WHERE company_id = ?').run(r.id);
            const secIds = r.secondary_industry_ids
              .split('|')
              .map((s) => s.trim())
              .filter(Boolean);
            const insertSec = db.prepare(
              'INSERT OR IGNORE INTO company_secondary_industries (company_id, industry_id) VALUES (?, ?)',
            );
            for (const indId of secIds) insertSec.run(r.id, indId);
          }
        } else if (table === 'product_lines') {
          db.prepare(`
            INSERT INTO product_lines (id, company_id, component_category_id, name, revenue_share_note, notes_md, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
            ON CONFLICT(id) DO UPDATE SET
              company_id = excluded.company_id,
              component_category_id = excluded.component_category_id,
              name = excluded.name,
              revenue_share_note = excluded.revenue_share_note,
              notes_md = excluded.notes_md,
              updated_at = datetime('now')
          `).run(
            r.id,
            r.company_id,
            r.component_category_id,
            r.name || r.id,
            r.revenue_share_note || '',
            r.notes_md || '',
          );
        } else if (table === 'product_generations') {
          const tagsArr = (r.spec_tags || '')
            .split('|')
            .map((s) => s.trim())
            .filter(Boolean);
          db.prepare(`
            INSERT INTO product_generations (
              id, product_line_id, generation_name, generation_order, prev_generation_id,
              spec_grade, spec_tags, lifecycle_status, release_period, notes_md, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
            ON CONFLICT(id) DO UPDATE SET
              product_line_id = excluded.product_line_id,
              generation_name = excluded.generation_name,
              generation_order = excluded.generation_order,
              prev_generation_id = excluded.prev_generation_id,
              spec_grade = excluded.spec_grade,
              spec_tags = excluded.spec_tags,
              lifecycle_status = excluded.lifecycle_status,
              release_period = excluded.release_period,
              notes_md = excluded.notes_md,
              updated_at = datetime('now')
          `).run(
            r.id,
            r.product_line_id,
            r.generation_name || r.id,
            Number(r.generation_order || 1),
            nullableStr(r.prev_generation_id),
            r.spec_grade || '',
            JSON.stringify(tagsArr),
            r.lifecycle_status || 'mass_production',
            r.release_period || '',
            r.notes_md || '',
          );
        } else if (table === 'supply_edges') {
          db.prepare(`
            INSERT INTO supply_edges (
              id, from_product_gen_id, to_product_gen_id, status, supply_role, share_pct,
              switching_difficulty, qualification_months, effective_from, effective_to,
              status_reason, confidence, source_url, source_note, notes, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
            ON CONFLICT(id) DO UPDATE SET
              from_product_gen_id = excluded.from_product_gen_id,
              to_product_gen_id = excluded.to_product_gen_id,
              status = excluded.status,
              supply_role = excluded.supply_role,
              share_pct = excluded.share_pct,
              switching_difficulty = excluded.switching_difficulty,
              qualification_months = excluded.qualification_months,
              effective_from = excluded.effective_from,
              effective_to = excluded.effective_to,
              status_reason = excluded.status_reason,
              confidence = excluded.confidence,
              source_url = excluded.source_url,
              source_note = excluded.source_note,
              notes = excluded.notes,
              updated_at = datetime('now')
          `).run(
            r.id,
            r.from_product_gen_id,
            r.to_product_gen_id,
            r.status || 'active',
            r.supply_role || 'primary',
            nullableNum(r.share_pct),
            r.switching_difficulty || 'medium',
            nullableNum(r.qualification_months),
            r.effective_from || '',
            r.effective_to || '',
            r.status_reason || '',
            r.confidence || 'confirmed',
            r.source_url || '',
            r.source_note || '',
            r.notes || '',
          );
        }
        upserted++;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        errors.push(`第 ${rowNum} 列 (${r.id || '無ID'}): ${msg}`);
      }
    }
  });

  run();
  return { upserted, errors };
}
