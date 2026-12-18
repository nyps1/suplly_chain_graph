import { Check, Copy, Download, FileSpreadsheet, Upload, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../api/client';

interface CsvSheetsModalProps {
  open: boolean;
  initialMode?: 'export' | 'import';
  onClose: () => void;
  onImported: () => Promise<void>;
  onEnsureSignedIn?: () => Promise<boolean>;
}

const TABLES = [
  { id: 'industries', label: '1. industries（產業分類）' },
  { id: 'component_categories', label: '2. component_categories（標準零組件品類）' },
  { id: 'companies', label: '3. companies（公司與跨產業標籤）' },
  { id: 'product_lines', label: '4. product_lines（公司產品線）' },
  { id: 'product_generations', label: '5. product_generations（產品世代與規格）' },
  { id: 'supply_edges', label: '6. supply_edges（產品世代供給關係）' },
];

function csvToTsv(csv: string): string {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < csv.length; i++) {
    const ch = csv[i];
    const next = csv[i + 1];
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
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (ch !== '\r') {
      cell += ch;
    }
  }
  row.push(cell);
  rows.push(row);
  return rows.map((r) => r.map((c) => c.replace(/[\t\r\n]+/g, ' ')).join('\t')).join('\n');
}

export function CsvSheetsModal({
  open,
  initialMode = 'export',
  onClose,
  onImported,
  onEnsureSignedIn,
}: CsvSheetsModalProps) {
  const [mode, setMode] = useState<'export' | 'import'>(initialMode);
  const [selectedTable, setSelectedTable] = useState('supply_edges');
  const [bundle, setBundle] = useState<Record<string, string>>({});
  const [jsonBackup, setJsonBackup] = useState<unknown>(null);
  const [copied, setCopied] = useState(false);
  const [importText, setImportText] = useState('');
  const [importResult, setImportResult] = useState<{ upserted: number; errors: string[] } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    api.exportBundle().then((res) => {
      setBundle(res.tables);
      setJsonBackup(res.json);
    });
  }, [open]);

  if (!open) return null;

  const currentCsv = bundle[selectedTable] ?? '';

  const handleCopyForSheets = async () => {
    const tsv = csvToTsv(currentCsv);
    await navigator.clipboard.writeText(tsv);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(jsonBackup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `supply-chain-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImportText(String(reader.result ?? ''));
    reader.readAsText(file, 'utf-8');
  };

  const handleRunImport = async () => {
    setBusy(true);
    setImportResult(null);
    try {
      if (onEnsureSignedIn) {
        const ok = await onEnsureSignedIn();
        if (!ok) {
          setBusy(false);
          return;
        }
      }
      const res = await api.importCsv(selectedTable, importText);
      setImportResult(res);
      if (res.upserted > 0) {
        await onImported();
        const refreshed = await api.exportBundle();
        setBundle(refreshed.tables);
        setJsonBackup(refreshed.json);
      }
    } catch (err) {
      setImportResult({
        upserted: 0,
        errors: [err instanceof Error ? err.message : '匯入失敗'],
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="scg-modal-backdrop" onClick={onClose}>
      <div className="scg-modal scg-modal-lg" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="scg-modal-head">
          <div className="scg-title-with-ticker">
            <FileSpreadsheet size={18} />
            <h3>CSV / Google Sheets 雙向匯入匯出</h3>
          </div>
          <button type="button" className="scg-btn-icon" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="scg-modal-subtabs">
          <button
            type="button"
            className={`scg-subtab ${mode === 'export' ? 'is-active' : ''}`}
            onClick={() => setMode('export')}
          >
            <Download size={14} />
            匯出至 CSV / Google Sheets
          </button>
          <button
            type="button"
            className={`scg-subtab ${mode === 'import' ? 'is-active' : ''}`}
            onClick={() => setMode('import')}
          >
            <Upload size={14} />
            從 CSV / Google Sheets 貼上匯入 (Upsert)
          </button>
        </div>

        <div className="scg-modal-body">
          <label className="scg-field">
            <span>選擇資料表（依編號 1 → 6 順序匯入可確保外鍵參照完整）</span>
            <select className="scg-input" value={selectedTable} onChange={(e) => setSelectedTable(e.target.value)}>
              {TABLES.map((t) => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
          </label>

          {mode === 'export' ? (
            <>
              <div className="scg-action-bar">
                <button type="button" className="scg-btn scg-btn-primary scg-btn-sm" onClick={handleCopyForSheets}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? '已複製！直接到 Google Sheets 按 Ctrl+V' : '複製為 Google Sheets 表格 (TSV)'}
                </button>
                <a
                  href={`/api/export/csv/${selectedTable}`}
                  download={`${selectedTable}.csv`}
                  className="scg-btn scg-btn-secondary scg-btn-sm"
                >
                  <Download size={14} />
                  下載 {selectedTable}.csv
                </a>
                <button type="button" className="scg-btn scg-btn-secondary scg-btn-sm" onClick={handleDownloadJson}>
                  下載完整 JSON 備份
                </button>
              </div>
              <pre className="scg-code-preview">{currentCsv}</pre>
            </>
          ) : (
            <>
              <p className="scg-muted-copy-sm">
                直接從 Google Sheets 全選複製貼上（自動偵測 Tab 分隔），或上傳 CSV 檔案。系統會依 <code>id</code> 欄位執行新增或覆寫更新（UPSERT）。
              </p>
              <div className="scg-action-bar">
                <label className="scg-btn scg-btn-secondary scg-btn-sm">
                  <Upload size={14} />
                  選擇 .csv 檔案
                  <input type="file" accept=".csv,.tsv,.txt" hidden onChange={handleFileUpload} />
                </label>
                <button
                  type="button"
                  className="scg-btn scg-btn-secondary scg-btn-sm"
                  onClick={() => setImportText(currentCsv)}
                >
                  帶入目前資料作為範本
                </button>
              </div>
              <textarea
                className="scg-input scg-mono-textarea"
                rows={10}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="貼上含表頭的 CSV 或 Google Sheets 內容..."
              />
              {importResult && (
                <div className={importResult.errors.length > 0 ? 'scg-callout-warn' : 'scg-callout-ok'}>
                  <div>
                    <strong>成功寫入 {importResult.upserted} 筆資料。</strong>
                    {importResult.errors.length > 0 && (
                      <ul className="scg-error-list">
                        {importResult.errors.map((e, i) => (
                          <li key={i}>{e}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="scg-modal-foot">
          <button type="button" className="scg-btn scg-btn-secondary" onClick={onClose}>關閉</button>
          {mode === 'import' && (
            <button
              type="button"
              className="scg-btn scg-btn-primary"
              disabled={busy || !importText.trim()}
              onClick={handleRunImport}
            >
              {busy ? '匯入中...' : `匯入至 ${selectedTable}`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
