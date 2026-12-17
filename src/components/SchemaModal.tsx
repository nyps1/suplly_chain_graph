import { Database, X } from 'lucide-react';

interface SchemaModalProps {
  open: boolean;
  onClose: () => void;
}

const SCHEMA_TABLES = [
  {
    name: 'industries',
    title: '產業分類表（支援可選 2 層）',
    purpose: '透過 parent_industry_id 支援「大產業 ⊃ 次產業」，單純產業留空即可作 1 層框。',
    cols: 'id, name, parent_industry_id, color, description, sort_order',
  },
  {
    name: 'component_categories',
    title: '標準零組件／能力品類表',
    purpose: '跨公司找同業替代供應商的核心橋樑（如 CCL、水冷板、先進封裝）。',
    cols: 'id, name, stage_hint, description',
  },
  {
    name: 'companies',
    title: '公司主表',
    purpose: '一家公司在畫布上只住一個主產業框，並記錄財務／停工健康狀態與 Markdown 研究筆記。',
    cols: 'id, name, ticker, market, primary_industry_id, secondary_industry_ids, health_status, status_reason, financial_summary, notes_md',
  },
  {
    name: 'product_lines',
    title: '公司產品線表',
    purpose: '連接公司與標準零組件品類（component_category_id），並記錄營收比重。',
    cols: 'id, company_id, component_category_id, name, revenue_share_note, notes_md',
  },
  {
    name: 'product_generations',
    title: '產品世代表（畫布最底層節點）',
    purpose: '每一代產品版本；prev_generation_id 驅動「歷代比對」，spec_grade（如 M8 / CoWoS-L）驅動「同規格替代廠比對」。',
    cols: 'id, product_line_id, generation_name, generation_order, prev_generation_id, spec_grade, spec_tags, lifecycle_status, release_period',
  },
  {
    name: 'supply_edges',
    title: '產品世代供給關係表（核心有向邊）',
    purpose: '嚴格連接「供應商產品世代 → 客戶產品世代」；含狀態時間軸、獨供/一供/二供占比、認證月數與可信度來源。',
    cols: 'id, from_product_gen_id, to_product_gen_id, status, supply_role, share_pct, switching_difficulty, qualification_months, confidence, source_note',
  },
  {
    name: 'saved_analyses',
    title: '分析書籤與斷鏈劇本表',
    purpose: '跨裝置保存個人常用的動態 Tier 焦點與突發斷鏈追蹤情境，隨時在手機、平板與電腦開啟。',
    cols: 'id, ownerId, title, kind, targetType, targetId, companyIds, genIds, filterIndustryId, notes',
  },
];

export function SchemaModal({ open, onClose }: SchemaModalProps) {
  if (!open) return null;

  return (
    <div className="scg-modal-backdrop" onClick={onClose}>
      <div className="scg-modal scg-modal-lg" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="scg-modal-head">
          <div className="scg-title-with-ticker">
            <Database size={18} />
            <h3>供應鏈資料模型結構（7 大核心實體）</h3>
          </div>
          <button type="button" className="scg-btn-icon" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="scg-modal-body">
          <div className="scg-info-box">
            <strong>核心設計心法：</strong>
            「產業歸類（多標籤＋可選 2 層）」與「上下游分級（依供給方向動態計算 Tier 1/2/3）」完全解耦；所有供給線嚴格連在「產品世代」之間，畫布收合時自動向上彙總（Roll-up），斷鏈模擬則沿 <code>component_category_id + spec_grade</code> 精準找替代廠。
          </div>

          <div className="scg-schema-list">
            {SCHEMA_TABLES.map((t, idx) => (
              <div key={t.name} className="scg-schema-row">
                <div className="scg-schema-row-head">
                  <span className="scg-schema-idx">{idx + 1}</span>
                  <code className="scg-schema-tbl">{t.name}</code>
                  <span className="scg-schema-title">{t.title}</span>
                </div>
                <p className="scg-schema-purpose">{t.purpose}</p>
                <div className="scg-schema-cols">{t.cols}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="scg-modal-foot">
          <button type="button" className="scg-btn scg-btn-primary" onClick={onClose}>
            了解
          </button>
        </div>
      </div>
    </div>
  );
}
