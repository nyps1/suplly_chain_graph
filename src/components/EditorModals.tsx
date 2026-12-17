import { X } from 'lucide-react';
import { useState } from 'react';
import type {
  Company,
  CompanyHealthStatus,
  ComponentCategory,
  ConfidenceLevel,
  FullGraphDataset,
  Industry,
  LifecycleStatus,
  MarketCode,
  ProductGeneration,
  ProductLine,
  StageHint,
  SupplyEdge,
  SupplyEdgeStatus,
  SupplyRole,
  SwitchingDifficulty,
} from '../../shared/types';
import {
  CONFIDENCE_LABELS,
  DIFFICULTY_LABELS,
  EDGE_STATUS_LABELS,
  HEALTH_LABELS,
  LIFECYCLE_LABELS,
  ROLE_LABELS,
  STAGE_LABELS,
} from '../utils/labels';

export type EditorModalState =
  | { kind: 'industry'; initial?: Partial<Industry>; isEdit?: boolean }
  | { kind: 'category'; initial?: Partial<ComponentCategory>; isEdit?: boolean }
  | { kind: 'company'; initial?: Partial<Company>; isEdit?: boolean }
  | { kind: 'product_line'; initial?: Partial<ProductLine>; isEdit?: boolean }
  | { kind: 'product_gen'; initial?: Partial<ProductGeneration>; isEdit?: boolean }
  | { kind: 'supply_edge'; initial?: Partial<SupplyEdge>; isEdit?: boolean }
  | null;

interface EditorModalsProps {
  modal: EditorModalState;
  dataset: FullGraphDataset;
  onClose: () => void;
  onSaveIndustry: (data: Partial<Industry>, editId?: string) => Promise<void>;
  onSaveCategory: (data: Partial<ComponentCategory>, editId?: string) => Promise<void>;
  onSaveCompany: (data: Partial<Company>, editId?: string) => Promise<void>;
  onSaveProductLine: (data: Partial<ProductLine>, editId?: string) => Promise<void>;
  onSaveProductGen: (data: Partial<ProductGeneration>, editId?: string) => Promise<void>;
  onSaveSupplyEdge: (data: Partial<SupplyEdge>, editId?: string) => Promise<void>;
}

const PRESET_COLORS = ['#2B5B84', '#2E6F65', '#8B5A2B', '#4C5B7A', '#6D4C6E', '#3F6212', '#9A3412', '#334155'];

export function EditorModals(props: EditorModalsProps) {
  const { modal, dataset, onClose } = props;
  if (!modal) return null;

  return (
    <div className="scg-modal-backdrop" onClick={onClose}>
      <div className="scg-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        {modal.kind === 'industry' && (
          <IndustryForm
            initial={modal.initial}
            isEdit={modal.isEdit}
            industries={dataset.industries}
            onClose={onClose}
            onSave={props.onSaveIndustry}
          />
        )}
        {modal.kind === 'category' && (
          <CategoryForm
            initial={modal.initial}
            isEdit={modal.isEdit}
            onClose={onClose}
            onSave={props.onSaveCategory}
          />
        )}
        {modal.kind === 'company' && (
          <CompanyForm
            initial={modal.initial}
            isEdit={modal.isEdit}
            industries={dataset.industries}
            onClose={onClose}
            onSave={props.onSaveCompany}
          />
        )}
        {modal.kind === 'product_line' && (
          <ProductLineForm
            initial={modal.initial}
            isEdit={modal.isEdit}
            dataset={dataset}
            onClose={onClose}
            onSave={props.onSaveProductLine}
          />
        )}
        {modal.kind === 'product_gen' && (
          <ProductGenForm
            initial={modal.initial}
            isEdit={modal.isEdit}
            dataset={dataset}
            onClose={onClose}
            onSave={props.onSaveProductGen}
          />
        )}
        {modal.kind === 'supply_edge' && (
          <SupplyEdgeForm
            initial={modal.initial}
            isEdit={modal.isEdit}
            dataset={dataset}
            onClose={onClose}
            onSave={props.onSaveSupplyEdge}
          />
        )}
      </div>
    </div>
  );
}

function IndustryForm({
  initial,
  isEdit,
  industries,
  onClose,
  onSave,
}: {
  initial?: Partial<Industry>;
  isEdit?: boolean;
  industries: Industry[];
  onClose: () => void;
  onSave: (data: Partial<Industry>, editId?: string) => Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [parentId, setParentId] = useState(initial?.parent_industry_id ?? '');
  const [color, setColor] = useState(initial?.color ?? '#2B5B84');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [sortOrder, setSortOrder] = useState(initial?.sort_order ?? industries.length + 1);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const topIndustries = industries.filter((i) => !i.parent_industry_id && i.id !== initial?.id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      await onSave(
        {
          name,
          parent_industry_id: parentId || null,
          color,
          description,
          sort_order: Number(sortOrder) || 0,
        },
        isEdit ? initial?.id : undefined,
      );
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : '儲存失敗');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="scg-modal-head">
        <h3>{isEdit ? '編輯產業分類' : '新增產業／次產業框'}</h3>
        <button type="button" className="scg-btn-icon" onClick={onClose}>
          <X size={16} />
        </button>
      </div>
      <div className="scg-modal-body">
        {err && <div className="scg-form-error">{err}</div>}
        <label className="scg-field">
          <span>產業名稱 *</span>
          <input className="scg-input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="例：先進封裝、低軌衛星、光通訊" />
        </label>
        <label className="scg-field">
          <span>所屬大產業（留空即為頂層大產業框）</span>
          <select className="scg-input" value={parentId} onChange={(e) => setParentId(e.target.value)}>
            <option value="">（無 — 作為頂層 1 層大產業框）</option>
            {topIndustries.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
        </label>
        <div className="scg-field-row">
          <label className="scg-field">
            <span>框線主題色</span>
            <div className="scg-color-swatches">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`scg-color-pick ${color === c ? 'is-active' : ''}`}
                  style={{ background: c }}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
          </label>
          <label className="scg-field" style={{ maxWidth: 110 }}>
            <span>排序權重</span>
            <input type="number" className="scg-input" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} />
          </label>
        </div>
        <label className="scg-field">
          <span>產業簡述</span>
          <textarea className="scg-input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="說明涵蓋領域與技術特性..." />
        </label>
      </div>
      <div className="scg-modal-foot">
        <button type="button" className="scg-btn scg-btn-secondary" onClick={onClose}>取消</button>
        <button type="submit" className="scg-btn scg-btn-primary" disabled={saving}>
          {saving ? '儲存中...' : '儲存產業'}
        </button>
      </div>
    </form>
  );
}

function CategoryForm({
  initial,
  isEdit,
  onClose,
  onSave,
}: {
  initial?: Partial<ComponentCategory>;
  isEdit?: boolean;
  onClose: () => void;
  onSave: (data: Partial<ComponentCategory>, editId?: string) => Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [stageHint, setStageHint] = useState<StageHint>(initial?.stage_hint ?? 'component');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      await onSave({ name, stage_hint: stageHint, description }, isEdit ? initial?.id : undefined);
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : '儲存失敗');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="scg-modal-head">
        <h3>{isEdit ? '編輯標準零組件品類' : '新增標準零組件／能力品類'}</h3>
        <button type="button" className="scg-btn-icon" onClick={onClose}>
          <X size={16} />
        </button>
      </div>
      <div className="scg-modal-body">
        {err && <div className="scg-form-error">{err}</div>}
        <p className="scg-muted-copy-sm">
          標準品類是系統在斷鏈模擬時比對「跨公司同業替代供應商」的關鍵橋樑。
        </p>
        <label className="scg-field">
          <span>品類名稱 *</span>
          <input className="scg-input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="例：水冷快接頭 (UQD)、高速銅纜 (AEC)、玻纖布" />
        </label>
        <label className="scg-field">
          <span>價值鏈參考階段</span>
          <select className="scg-input" value={stageHint} onChange={(e) => setStageHint(e.target.value as StageHint)}>
            {(Object.keys(STAGE_LABELS) as StageHint[]).map((k) => (
              <option key={k} value={k}>
                {STAGE_LABELS[k]}
              </option>
            ))}
          </select>
        </label>
        <label className="scg-field">
          <span>品類說明</span>
          <textarea className="scg-input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
      </div>
      <div className="scg-modal-foot">
        <button type="button" className="scg-btn scg-btn-secondary" onClick={onClose}>取消</button>
        <button type="submit" className="scg-btn scg-btn-primary" disabled={saving}>
          {saving ? '儲存中...' : '儲存品類'}
        </button>
      </div>
    </form>
  );
}

function CompanyForm({
  initial,
  isEdit,
  industries,
  onClose,
  onSave,
}: {
  initial?: Partial<Company>;
  isEdit?: boolean;
  industries: Industry[];
  onClose: () => void;
  onSave: (data: Partial<Company>, editId?: string) => Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [ticker, setTicker] = useState(initial?.ticker ?? '');
  const [market, setMarket] = useState<MarketCode>(initial?.market ?? 'TW');
  const [primaryInd, setPrimaryInd] = useState(initial?.primary_industry_id ?? industries[0]?.id ?? '');
  const [secInds, setSecInds] = useState<string[]>(initial?.secondary_industry_ids ?? []);
  const [health, setHealth] = useState<CompanyHealthStatus>(initial?.health_status ?? 'normal');
  const [statusReason, setStatusReason] = useState(initial?.status_reason ?? '');
  const [finSummary, setFinSummary] = useState(initial?.financial_summary ?? '');
  const [notesMd, setNotesMd] = useState(initial?.notes_md ?? '');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const toggleSec = (id: string) => {
    setSecInds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      await onSave(
        {
          name,
          ticker,
          market,
          primary_industry_id: primaryInd,
          secondary_industry_ids: secInds.filter((id) => id !== primaryInd),
          health_status: health,
          status_reason: statusReason,
          financial_summary: finSummary,
          notes_md: notesMd,
        },
        isEdit ? initial?.id : undefined,
      );
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : '儲存失敗');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="scg-modal-head">
        <h3>{isEdit ? '編輯公司資料' : '新增公司'}</h3>
        <button type="button" className="scg-btn-icon" onClick={onClose}>
          <X size={16} />
        </button>
      </div>
      <div className="scg-modal-body">
        {err && <div className="scg-form-error">{err}</div>}
        <div className="scg-field-row">
          <label className="scg-field" style={{ flex: 2 }}>
            <span>公司名稱 *</span>
            <input className="scg-input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="例：貿聯-KY、欣興" />
          </label>
          <label className="scg-field" style={{ flex: 1 }}>
            <span>股票代號</span>
            <input className="scg-input" value={ticker} onChange={(e) => setTicker(e.target.value)} placeholder="3665.TW" />
          </label>
          <label className="scg-field" style={{ maxWidth: 100 }}>
            <span>市場別</span>
            <select className="scg-input" value={market} onChange={(e) => setMarket(e.target.value as MarketCode)}>
              {['TW', 'US', 'JP', 'KR', 'CN', 'EU', 'PRIVATE'].map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="scg-field">
          <span>畫布主歸屬產業框 *</span>
          <select className="scg-input" required value={primaryInd} onChange={(e) => setPrimaryInd(e.target.value)}>
            {industries.map((i) => (
              <option key={i.id} value={i.id}>
                {i.parent_industry_id ? `↳ ${i.name}` : i.name}
              </option>
            ))}
          </select>
        </label>

        <div className="scg-field">
          <span>跨產業次標籤（可複選，讓跨界公司出現在多產業篩選中）</span>
          <div className="scg-chip-picker">
            {industries
              .filter((i) => i.id !== primaryInd)
              .map((i) => {
                const active = secInds.includes(i.id);
                return (
                  <button
                    key={i.id}
                    type="button"
                    className={`scg-pick-chip ${active ? 'is-picked-blue' : ''}`}
                    onClick={() => toggleSec(i.id)}
                  >
                    {i.name}
                  </button>
                );
              })}
          </div>
        </div>

        <div className="scg-field-row">
          <label className="scg-field" style={{ flex: 1 }}>
            <span>營運／財務狀態</span>
            <select className="scg-input" value={health} onChange={(e) => setHealth(e.target.value as CompanyHealthStatus)}>
              {(Object.keys(HEALTH_LABELS) as CompanyHealthStatus[]).map((k) => (
                <option key={k} value={k}>{HEALTH_LABELS[k]}</option>
              ))}
            </select>
          </label>
          <label className="scg-field" style={{ flex: 2 }}>
            <span>風險／停工原因（選填）</span>
            <input className="scg-input" value={statusReason} onChange={(e) => setStatusReason(e.target.value)} placeholder="例：廠房火災、財務週轉異常" />
          </label>
        </div>

        <label className="scg-field">
          <span>財務與營收占比摘要</span>
          <input className="scg-input" value={finSummary} onChange={(e) => setFinSummary(e.target.value)} placeholder="例：AI 伺服器占比 45%，毛利率 31%" />
        </label>

        <label className="scg-field">
          <span>研究筆記（支援 Markdown）</span>
          <textarea className="scg-input" rows={4} value={notesMd} onChange={(e) => setNotesMd(e.target.value)} placeholder="### 競爭優勢與觀察重點..." />
        </label>
      </div>
      <div className="scg-modal-foot">
        <button type="button" className="scg-btn scg-btn-secondary" onClick={onClose}>取消</button>
        <button type="submit" className="scg-btn scg-btn-primary" disabled={saving}>
          {saving ? '儲存中...' : '儲存公司'}
        </button>
      </div>
    </form>
  );
}

function ProductLineForm({
  initial,
  isEdit,
  dataset,
  onClose,
  onSave,
}: {
  initial?: Partial<ProductLine>;
  isEdit?: boolean;
  dataset: FullGraphDataset;
  onClose: () => void;
  onSave: (data: Partial<ProductLine>, editId?: string) => Promise<void>;
}) {
  const [companyId, setCompanyId] = useState(initial?.company_id ?? dataset.companies[0]?.id ?? '');
  const [categoryId, setCategoryId] = useState(
    initial?.component_category_id ?? dataset.component_categories[0]?.id ?? '',
  );
  const [name, setName] = useState(initial?.name ?? '');
  const [revNote, setRevNote] = useState(initial?.revenue_share_note ?? '');
  const [notesMd, setNotesMd] = useState(initial?.notes_md ?? '');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      await onSave(
        {
          company_id: companyId,
          component_category_id: categoryId,
          name,
          revenue_share_note: revNote,
          notes_md: notesMd,
        },
        isEdit ? initial?.id : undefined,
      );
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : '儲存失敗');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="scg-modal-head">
        <h3>{isEdit ? '編輯公司產品線' : '新增公司產品線'}</h3>
        <button type="button" className="scg-btn-icon" onClick={onClose}>
          <X size={16} />
        </button>
      </div>
      <div className="scg-modal-body">
        {err && <div className="scg-form-error">{err}</div>}
        <label className="scg-field">
          <span>所屬公司 *</span>
          <select className="scg-input" required value={companyId} onChange={(e) => setCompanyId(e.target.value)}>
            {dataset.companies.map((c) => (
              <option key={c.id} value={c.id}>{c.name} {c.ticker ? `(${c.ticker})` : ''}</option>
            ))}
          </select>
        </label>
        <label className="scg-field">
          <span>標準零組件／能力品類（用於斷鏈比對替代廠）*</span>
          <select className="scg-input" required value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            {dataset.component_categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </label>
        <label className="scg-field">
          <span>產品線名稱 *</span>
          <input className="scg-input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="例：高頻高速 CCL、AI 機櫃水冷板" />
        </label>
        <label className="scg-field">
          <span>營收／毛利備註</span>
          <input className="scg-input" value={revNote} onChange={(e) => setRevNote(e.target.value)} placeholder="例：佔公司營收 35%" />
        </label>
        <label className="scg-field">
          <span>研究筆記</span>
          <textarea className="scg-input" rows={3} value={notesMd} onChange={(e) => setNotesMd(e.target.value)} />
        </label>
      </div>
      <div className="scg-modal-foot">
        <button type="button" className="scg-btn scg-btn-secondary" onClick={onClose}>取消</button>
        <button type="submit" className="scg-btn scg-btn-primary" disabled={saving}>
          {saving ? '儲存中...' : '儲存產品線'}
        </button>
      </div>
    </form>
  );
}

function ProductGenForm({
  initial,
  isEdit,
  dataset,
  onClose,
  onSave,
}: {
  initial?: Partial<ProductGeneration>;
  isEdit?: boolean;
  dataset: FullGraphDataset;
  onClose: () => void;
  onSave: (data: Partial<ProductGeneration>, editId?: string) => Promise<void>;
}) {
  const coById = new Map(dataset.companies.map((c) => [c.id, c]));
  const [lineId, setLineId] = useState(initial?.product_line_id ?? dataset.product_lines[0]?.id ?? '');
  const [genName, setGenName] = useState(initial?.generation_name ?? '');
  const [genOrder, setGenOrder] = useState(initial?.generation_order ?? 1);
  const [prevGenId, setPrevGenId] = useState(initial?.prev_generation_id ?? '');
  const [specGrade, setSpecGrade] = useState(initial?.spec_grade ?? '');
  const [specTagsText, setSpecTagsText] = useState((initial?.spec_tags ?? []).join(', '));
  const [lifecycle, setLifecycle] = useState<LifecycleStatus>(initial?.lifecycle_status ?? 'mass_production');
  const [releasePeriod, setReleasePeriod] = useState(initial?.release_period ?? '');
  const [notesMd, setNotesMd] = useState(initial?.notes_md ?? '');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const sameLineGens = dataset.product_generations.filter(
    (g) => g.product_line_id === lineId && g.id !== initial?.id,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      const tags = specTagsText
        .split(/[,，|]/)
        .map((s) => s.trim())
        .filter(Boolean);
      await onSave(
        {
          product_line_id: lineId,
          generation_name: genName,
          generation_order: Number(genOrder) || 1,
          prev_generation_id: prevGenId || null,
          spec_grade: specGrade.trim(),
          spec_tags: tags,
          lifecycle_status: lifecycle,
          release_period: releasePeriod,
          notes_md: notesMd,
        },
        isEdit ? initial?.id : undefined,
      );
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : '儲存失敗');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="scg-modal-head">
        <h3>{isEdit ? '編輯產品世代' : '新增產品世代'}</h3>
        <button type="button" className="scg-btn-icon" onClick={onClose}>
          <X size={16} />
        </button>
      </div>
      <div className="scg-modal-body">
        {err && <div className="scg-form-error">{err}</div>}
        <label className="scg-field">
          <span>所屬產品線 *</span>
          <select className="scg-input" required value={lineId} onChange={(e) => setLineId(e.target.value)}>
            {dataset.product_lines.map((pl) => (
              <option key={pl.id} value={pl.id}>
                {coById.get(pl.company_id)?.name ?? ''} · {pl.name}
              </option>
            ))}
          </select>
        </label>

        <div className="scg-field-row">
          <label className="scg-field" style={{ flex: 3 }}>
            <span>世代名稱／型號 *</span>
            <input className="scg-input" required value={genName} onChange={(e) => setGenName(e.target.value)} placeholder="例：EM-892K (M8)、GB300 NVL72" />
          </label>
          <label className="scg-field" style={{ maxWidth: 96 }}>
            <span>第幾代</span>
            <input type="number" min={1} className="scg-input" value={genOrder} onChange={(e) => setGenOrder(Number(e.target.value))} />
          </label>
        </div>

        <div className="scg-field-row">
          <label className="scg-field" style={{ flex: 1 }}>
            <span>標準規格等級（替代廠比對鍵）</span>
            <input className="scg-input" value={specGrade} onChange={(e) => setSpecGrade(e.target.value)} placeholder="例：M8、3nm、CoWoS-L、Liquid-1200W" />
          </label>
          <label className="scg-field" style={{ flex: 1 }}>
            <span>銜接前一代（驅動歷代 Diff）</span>
            <select className="scg-input" value={prevGenId} onChange={(e) => setPrevGenId(e.target.value)}>
              <option value="">（無 — 起始世代）</option>
              {sameLineGens.map((g) => (
                <option key={g.id} value={g.id}>
                  G{g.generation_order} · {g.generation_name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="scg-field-row">
          <label className="scg-field" style={{ flex: 1 }}>
            <span>生命週期狀態</span>
            <select className="scg-input" value={lifecycle} onChange={(e) => setLifecycle(e.target.value as LifecycleStatus)}>
              {(Object.keys(LIFECYCLE_LABELS) as LifecycleStatus[]).map((k) => (
                <option key={k} value={k}>{LIFECYCLE_LABELS[k]}</option>
              ))}
            </select>
          </label>
          <label className="scg-field" style={{ flex: 1 }}>
            <span>上市／量產時程</span>
            <input className="scg-input" value={releasePeriod} onChange={(e) => setReleasePeriod(e.target.value)} placeholder="例：2025 Q1" />
          </label>
        </div>

        <label className="scg-field">
          <span>補充規格標籤（逗號分隔）</span>
          <input className="scg-input" value={specTagsText} onChange={(e) => setSpecTagsText(e.target.value)} placeholder="M8, Ultra-Low-Loss, HVLP3" />
        </label>

        <label className="scg-field">
          <span>世代研究筆記（Markdown）</span>
          <textarea className="scg-input" rows={3} value={notesMd} onChange={(e) => setNotesMd(e.target.value)} placeholder="ASP 變化、認證難度、技術瓶頸..." />
        </label>
      </div>
      <div className="scg-modal-foot">
        <button type="button" className="scg-btn scg-btn-secondary" onClick={onClose}>取消</button>
        <button type="submit" className="scg-btn scg-btn-primary" disabled={saving}>
          {saving ? '儲存中...' : '儲存產品世代'}
        </button>
      </div>
    </form>
  );
}

function SupplyEdgeForm({
  initial,
  isEdit,
  dataset,
  onClose,
  onSave,
}: {
  initial?: Partial<SupplyEdge>;
  isEdit?: boolean;
  dataset: FullGraphDataset;
  onClose: () => void;
  onSave: (data: Partial<SupplyEdge>, editId?: string) => Promise<void>;
}) {
  const coById = new Map(dataset.companies.map((c) => [c.id, c]));
  const plById = new Map(dataset.product_lines.map((l) => [l.id, l]));

  const genOptions = dataset.product_generations.map((g) => {
    const pl = plById.get(g.product_line_id);
    const co = pl ? coById.get(pl.company_id) : undefined;
    return {
      id: g.id,
      label: `${co?.name ?? ''} · ${g.generation_name}${g.spec_grade ? ` [${g.spec_grade}]` : ''}`,
    };
  });

  const [fromId, setFromId] = useState(initial?.from_product_gen_id ?? genOptions[0]?.id ?? '');
  const [toId, setToId] = useState(initial?.to_product_gen_id ?? genOptions[1]?.id ?? '');
  const [status, setStatus] = useState<SupplyEdgeStatus>(initial?.status ?? 'active');
  const [role, setRole] = useState<SupplyRole>(initial?.supply_role ?? 'primary');
  const [sharePct, setSharePct] = useState(initial?.share_pct !== null && initial?.share_pct !== undefined ? String(initial.share_pct) : '');
  const [difficulty, setDifficulty] = useState<SwitchingDifficulty>(initial?.switching_difficulty ?? 'medium');
  const [qualMonths, setQualMonths] = useState(initial?.qualification_months !== null && initial?.qualification_months !== undefined ? String(initial.qualification_months) : '');
  const [effectiveFrom, setEffectiveFrom] = useState(initial?.effective_from ?? '');
  const [effectiveTo, setEffectiveTo] = useState(initial?.effective_to ?? '');
  const [statusReason, setStatusReason] = useState(initial?.status_reason ?? '');
  const [confidence, setConfidence] = useState<ConfidenceLevel>(initial?.confidence ?? 'confirmed');
  const [sourceNote, setSourceNote] = useState(initial?.source_note ?? '');
  const [sourceUrl, setSourceUrl] = useState(initial?.source_url ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      await onSave(
        {
          from_product_gen_id: fromId,
          to_product_gen_id: toId,
          status,
          supply_role: role,
          share_pct: sharePct.trim() === '' ? null : Number(sharePct),
          switching_difficulty: difficulty,
          qualification_months: qualMonths.trim() === '' ? null : Number(qualMonths),
          effective_from: effectiveFrom,
          effective_to: effectiveTo,
          status_reason: statusReason,
          confidence,
          source_note: sourceNote,
          source_url: sourceUrl,
          notes,
        },
        isEdit ? initial?.id : undefined,
      );
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : '儲存失敗');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="scg-modal-head">
        <h3>{isEdit ? '編輯產品世代供給關係' : '新增產品世代供給關係'}</h3>
        <button type="button" className="scg-btn-icon" onClick={onClose}>
          <X size={16} />
        </button>
      </div>
      <div className="scg-modal-body">
        {err && <div className="scg-form-error">{err}</div>}
        <label className="scg-field">
          <span>上游供應商產品世代（供給方）*</span>
          <select className="scg-input" required value={fromId} onChange={(e) => setFromId(e.target.value)}>
            {genOptions.map((o) => (
              <option key={o.id} value={o.id}>{o.label}</option>
            ))}
          </select>
        </label>
        <label className="scg-field">
          <span>下游被供給產品世代（客戶方）*</span>
          <select className="scg-input" required value={toId} onChange={(e) => setToId(e.target.value)}>
            {genOptions.map((o) => (
              <option key={o.id} value={o.id}>{o.label}</option>
            ))}
          </select>
        </label>

        <div className="scg-field-row">
          <label className="scg-field" style={{ flex: 1 }}>
            <span>供給狀態</span>
            <select className="scg-input" value={status} onChange={(e) => setStatus(e.target.value as SupplyEdgeStatus)}>
              {(Object.keys(EDGE_STATUS_LABELS) as SupplyEdgeStatus[]).map((k) => (
                <option key={k} value={k}>{EDGE_STATUS_LABELS[k]}</option>
              ))}
            </select>
          </label>
          <label className="scg-field" style={{ flex: 1 }}>
            <span>供貨角色</span>
            <select className="scg-input" value={role} onChange={(e) => setRole(e.target.value as SupplyRole)}>
              {(Object.keys(ROLE_LABELS) as SupplyRole[]).map((k) => (
                <option key={k} value={k}>{ROLE_LABELS[k]}</option>
              ))}
            </select>
          </label>
          <label className="scg-field" style={{ maxWidth: 110 }}>
            <span>供貨占比 %</span>
            <input type="number" min={0} max={100} className="scg-input" value={sharePct} onChange={(e) => setSharePct(e.target.value)} placeholder="70" />
          </label>
        </div>

        <div className="scg-field-row">
          <label className="scg-field" style={{ flex: 1 }}>
            <span>切換難度</span>
            <select className="scg-input" value={difficulty} onChange={(e) => setDifficulty(e.target.value as SwitchingDifficulty)}>
              {(Object.keys(DIFFICULTY_LABELS) as SwitchingDifficulty[]).map((k) => (
                <option key={k} value={k}>{DIFFICULTY_LABELS[k]}</option>
              ))}
            </select>
          </label>
          <label className="scg-field" style={{ maxWidth: 130 }}>
            <span>替換認證（月）</span>
            <input type="number" min={0} className="scg-input" value={qualMonths} onChange={(e) => setQualMonths(e.target.value)} placeholder="6" />
          </label>
          <label className="scg-field" style={{ flex: 1 }}>
            <span>消息可信度</span>
            <select className="scg-input" value={confidence} onChange={(e) => setConfidence(e.target.value as ConfidenceLevel)}>
              {(Object.keys(CONFIDENCE_LABELS) as ConfidenceLevel[]).map((k) => (
                <option key={k} value={k}>{CONFIDENCE_LABELS[k]}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="scg-field-row">
          <label className="scg-field" style={{ flex: 1 }}>
            <span>生效起點</span>
            <input className="scg-input" value={effectiveFrom} onChange={(e) => setEffectiveFrom(e.target.value)} placeholder="2024-Q4" />
          </label>
          <label className="scg-field" style={{ flex: 1 }}>
            <span>結束／斷鏈時間（進行中留空）</span>
            <input className="scg-input" value={effectiveTo} onChange={(e) => setEffectiveTo(e.target.value)} placeholder="2026-11" />
          </label>
        </div>

        <label className="scg-field">
          <span>變動或斷鏈原因</span>
          <input className="scg-input" value={statusReason} onChange={(e) => setStatusReason(e.target.value)} placeholder="例：財務困難無法交貨／良率未達標降單／二供驗證通過" />
        </label>

        <div className="scg-field-row">
          <label className="scg-field" style={{ flex: 1 }}>
            <span>資料來源簡記</span>
            <input className="scg-input" value={sourceNote} onChange={(e) => setSourceNote(e.target.value)} placeholder="2025 Q4 法說會簡報" />
          </label>
          <label className="scg-field" style={{ flex: 1 }}>
            <span>來源連結 URL</span>
            <input className="scg-input" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://..." />
          </label>
        </div>

        <label className="scg-field">
          <span>備註</span>
          <textarea className="scg-input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>
      </div>
      <div className="scg-modal-foot">
        <button type="button" className="scg-btn scg-btn-secondary" onClick={onClose}>取消</button>
        <button type="submit" className="scg-btn scg-btn-primary" disabled={saving}>
          {saving ? '儲存中...' : '儲存供給連線'}
        </button>
      </div>
    </form>
  );
}
