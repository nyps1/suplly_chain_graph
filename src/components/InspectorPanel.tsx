import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Building2,
  ChevronRight,
  Crosshair,
  ExternalLink,
  Flame,
  GitCompare,
  Layers,
  Link2,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { marked } from 'marked';
import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  Company,
  CompanyHealthStatus,
  DisruptionSimulationResult,
  FullGraphDataset,
  GenerationDiffResult,
  Industry,
  ProductGeneration,
  ProductLine,
  SavedAnalysis,
  SupplyEdge,
  TierResult,
} from '../../shared/types';
import {
  CONFIDENCE_LABELS,
  DIFFICULTY_LABELS,
  EDGE_STATUS_LABELS,
  HEALTH_LABELS,
  LIFECYCLE_LABELS,
  ROLE_LABELS,
  SEVERITY_LABELS,
} from '../utils/labels';

export type SelectionTarget =
  | { type: 'industry'; id: string }
  | { type: 'company'; id: string }
  | { type: 'generation'; id: string }
  | { type: 'edge'; edgeId: string; underlyingEdgeIds: string[] }
  | null;

interface InspectorPanelProps {
  dataset: FullGraphDataset;
  selection: SelectionTarget;
  activeTab: 'detail' | 'simulator';
  onTabChange: (tab: 'detail' | 'simulator') => void;
  onSelect: (target: SelectionTarget) => void;
  backLabel: string | null;
  onGoBack: () => void;
  tierResult: TierResult | null;
  onRunTier: (targetType: 'company' | 'generation', targetId: string) => void;
  onClearTier: () => void;
  genDiff: GenerationDiffResult | null;
  onRunGenDiff: (fromGenId: string, toGenId: string) => void;
  onClearGenDiff: () => void;
  simCompanyIds: string[];
  simGenIds: string[];
  includeRealDisruptions: boolean;
  disruptionResult: DisruptionSimulationResult | null;
  onToggleSimCompany: (companyId: string) => void;
  onToggleSimGen: (genId: string) => void;
  onToggleIncludeReal: (val: boolean) => void;
  onApplySimPreset: (companyIds: string[], genIds: string[]) => void;
  onClearSimulation: () => void;
  savedAnalyses: SavedAnalysis[];
  onSaveBookmark: (kind: 'disruption' | 'tier') => Promise<void>;
  onApplyBookmark: (item: SavedAnalysis) => void;
  onDeleteBookmark: (id: string) => Promise<void>;
  onQuickHealthUpdate: (company: Company, status: CompanyHealthStatus) => void;
  onEditIndustry: (ind: Industry) => void;
  onDeleteIndustry: (ind: Industry) => void;
  onEditCompany: (comp: Company) => void;
  onDeleteCompany: (comp: Company) => void;
  onCreateCompanyInIndustry: (industryId: string) => void;
  onCreateProductLine: (companyId: string) => void;
  onEditProductLine: (line: ProductLine) => void;
  onDeleteProductLine: (line: ProductLine) => void;
  onCreateProductGen: (productLineId: string) => void;
  onEditProductGen: (gen: ProductGeneration) => void;
  onDeleteProductGen: (gen: ProductGeneration) => void;
  onCreateSupplyEdge: (preset?: Partial<SupplyEdge>) => void;
  onEditSupplyEdge: (edge: SupplyEdge) => void;
  onDeleteSupplyEdge: (edge: SupplyEdge) => void;
  onClosePanel?: () => void;
}

function renderSafeMarkdown(md: string): string {
  if (!md.trim()) return '';
  const escaped = md.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return marked.parse(escaped, { async: false }) as string;
}

export function InspectorPanel(props: InspectorPanelProps) {
  const {
    dataset,
    selection,
    activeTab,
    onTabChange,
    onSelect,
    backLabel,
    onGoBack,
    tierResult,
    onRunTier,
    onClearTier,
    genDiff,
    onRunGenDiff,
    onClearGenDiff,
    simCompanyIds,
    simGenIds,
    includeRealDisruptions,
    disruptionResult,
    onToggleSimCompany,
    onToggleSimGen,
    onToggleIncludeReal,
    onApplySimPreset,
    onClearSimulation,
  } = props;

  const [simSearch, setSimSearch] = useState('');
  const scrollWrapRef = useRef<HTMLDivElement | null>(null);

  // Reset scroll to top cleanly when stepping forward/backward between pages
  useEffect(() => {
    if (scrollWrapRef.current) {
      scrollWrapRef.current.scrollTop = 0;
    }
  }, [selection, activeTab]);

  const lookups = useMemo(() => {
    const indById = new Map(dataset.industries.map((i) => [i.id, i]));
    const catById = new Map(dataset.component_categories.map((c) => [c.id, c]));
    const coById = new Map(dataset.companies.map((c) => [c.id, c]));
    const plById = new Map(dataset.product_lines.map((l) => [l.id, l]));
    const pgById = new Map(dataset.product_generations.map((g) => [g.id, g]));
    const edgeById = new Map(dataset.supply_edges.map((e) => [e.id, e]));
    return { indById, catById, coById, plById, pgById, edgeById };
  }, [dataset]);

  const genLabel = (genId: string): string => {
    const g = lookups.pgById.get(genId);
    if (!g) return genId;
    const pl = lookups.plById.get(g.product_line_id);
    const co = pl ? lookups.coById.get(pl.company_id) : undefined;
    return co ? `${co.name} · ${g.generation_name}` : g.generation_name;
  };

  const simFilteredCompanies = useMemo(() => {
    const q = simSearch.trim().toLowerCase();
    return dataset.companies.filter(
      (c) => !q || c.name.toLowerCase().includes(q) || c.ticker.toLowerCase().includes(q),
    );
  }, [dataset.companies, simSearch]);

  const renderIndustryDetail = (indId: string) => {
    const ind = lookups.indById.get(indId);
    if (!ind) return null;
    const parent = ind.parent_industry_id ? lookups.indById.get(ind.parent_industry_id) : null;
    const subInds = dataset.industries.filter((i) => i.parent_industry_id === ind.id);
    const primaryCompanies = dataset.companies.filter((c) => c.primary_industry_id === ind.id);
    const secondaryCompanies = dataset.companies.filter((c) =>
      c.secondary_industry_ids.includes(ind.id),
    );

    return (
      <div className="scg-inspector-body">
        <div className="scg-entity-head">
          <div className="scg-entity-eyebrow">
            <span className="scg-swatch-dot" style={{ background: ind.color }} />
            <span>{parent ? `次產業 · 隸屬「${parent.name}」` : '大產業框'}</span>
          </div>
          <div className="scg-entity-title-row">
            <h2>{ind.name}</h2>
            <div className="scg-icon-btn-group">
              <button type="button" className="scg-btn-icon" title="編輯產業" onClick={() => props.onEditIndustry(ind)}>
                <Pencil size={14} />
              </button>
              <button type="button" className="scg-btn-icon is-danger" title="刪除產業" onClick={() => props.onDeleteIndustry(ind)}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
          {ind.description && <p className="scg-muted-copy">{ind.description}</p>}
        </div>

        <div className="scg-action-bar">
          <button
            type="button"
            className="scg-btn scg-btn-primary scg-btn-sm"
            onClick={() => props.onCreateCompanyInIndustry(ind.id)}
          >
            <Plus size={14} />
            在此產業新增公司
          </button>
        </div>

        {subInds.length > 0 && (
          <section className="scg-section">
            <h3 className="scg-section-title">下轄次產業 ({subInds.length})</h3>
            <div className="scg-list-stack">
              {subInds.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  className="scg-list-item"
                  onClick={() => onSelect({ type: 'industry', id: sub.id })}
                >
                  <span className="scg-swatch-dot" style={{ background: sub.color }} />
                  <span className="scg-list-item-main">{sub.name}</span>
                  <ArrowRight size={13} className="scg-muted-icon" />
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="scg-section">
          <h3 className="scg-section-title">主歸屬公司 ({primaryCompanies.length})</h3>
          {primaryCompanies.length === 0 ? (
            <p className="scg-empty-hint">此層級目前無直接主歸屬公司（可能分布在下層次產業中）。</p>
          ) : (
            <div className="scg-list-stack">
              {primaryCompanies.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="scg-list-item"
                  onClick={() => onSelect({ type: 'company', id: c.id })}
                >
                  <span className={`scg-health-dot dot-${c.health_status}`} />
                  <span className="scg-list-item-main">{c.name}</span>
                  {c.ticker && (
                    <span className={`scg-ticker ${c.market === 'US' ? 'is-us-ticker' : ''}`}>
                      {c.ticker}
                    </span>
                  )}
                  <ChevronRight size={14} className="scg-muted-icon" />
                </button>
              ))}
            </div>
          )}
        </section>

        {secondaryCompanies.length > 0 && (
          <section className="scg-section">
            <h3 className="scg-section-title">跨產業關聯公司（次標籤：{secondaryCompanies.length}）</h3>
            <div className="scg-list-stack">
              {secondaryCompanies.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="scg-list-item"
                  onClick={() => onSelect({ type: 'company', id: c.id })}
                >
                  <Building2 size={13} className="scg-muted-icon" />
                  <span className="scg-list-item-main">{c.name}</span>
                  {c.market === 'US' && <span className="scg-ticker is-us-ticker">{c.ticker}</span>}
                  <span className="scg-tag-xs">{lookups.indById.get(c.primary_industry_id)?.name}</span>
                  <ChevronRight size={14} className="scg-muted-icon" />
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  };

  const renderCompanyDetail = (companyId: string) => {
    const comp = lookups.coById.get(companyId);
    if (!comp) return null;
    const primaryInd = lookups.indById.get(comp.primary_industry_id);
    const lines = dataset.product_lines.filter((l) => l.company_id === comp.id);
    const isSimulatedOrigin = simCompanyIds.includes(comp.id);
    const isTierTarget = tierResult?.targetType === 'company' && tierResult.targetId === comp.id;

    return (
      <div className="scg-inspector-body">
        <div className="scg-entity-head">
          <div className="scg-entity-eyebrow">
            <span className="scg-swatch-dot" style={{ background: primaryInd?.color || '#475569' }} />
            <span>{primaryInd?.name || comp.primary_industry_id}</span>
            {comp.market === 'US' ? (
              <span className="scg-us-market-tag">美股 US</span>
            ) : (
              comp.market && <span className="scg-tag-xs">{comp.market}</span>
            )}
          </div>
          <div className="scg-entity-title-row">
            <div className="scg-title-with-ticker">
              <h2>{comp.name}</h2>
              {comp.ticker && (
                <span className={`scg-ticker-lg ${comp.market === 'US' ? 'is-us-ticker' : ''}`}>
                  {comp.ticker}
                </span>
              )}
            </div>
            <div className="scg-icon-btn-group">
              <button type="button" className="scg-btn-icon" title="編輯公司" onClick={() => props.onEditCompany(comp)}>
                <Pencil size={14} />
              </button>
              <button type="button" className="scg-btn-icon is-danger" title="刪除公司" onClick={() => props.onDeleteCompany(comp)}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          {comp.secondary_industry_ids.length > 0 && (
            <div className="scg-tag-row">
              <span className="scg-meta-label">跨產業標籤：</span>
              {comp.secondary_industry_ids.map((id) => (
                <span key={id} className="scg-tag-xs">
                  {lookups.indById.get(id)?.name ?? id}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Action buttons: Tier Focus + What-if Disruption */}
        <div className="scg-action-bar">
          <button
            type="button"
            className={`scg-btn scg-btn-sm ${isTierTarget ? 'scg-btn-primary' : 'scg-btn-secondary'}`}
            onClick={() => (isTierTarget ? onClearTier() : onRunTier('company', comp.id))}
          >
            <Crosshair size={14} />
            {isTierTarget ? '取消 Tier 聚焦' : '動態算上下游 Tier'}
          </button>
          <button
            type="button"
            className={`scg-btn scg-btn-sm ${isSimulatedOrigin ? 'scg-btn-danger' : 'scg-btn-danger-outline'}`}
            onClick={() => {
              onToggleSimCompany(comp.id);
              onTabChange('simulator');
            }}
          >
            <Flame size={14} />
            {isSimulatedOrigin ? '取消模擬斷鏈' : '模擬此公司斷鏈'}
          </button>
        </div>

        {/* Quick Health Status Switcher */}
        <section className="scg-section">
          <h3 className="scg-section-title">公司營運／財務真實狀態</h3>
          <div className="scg-segmented-row">
            {(['normal', 'warning', 'disrupted', 'bankrupt'] as CompanyHealthStatus[]).map((st) => (
              <button
                key={st}
                type="button"
                className={`scg-seg-btn ${comp.health_status === st ? `is-active status-${st}` : ''}`}
                onClick={() => props.onQuickHealthUpdate(comp, st)}
              >
                {HEALTH_LABELS[st]}
              </button>
            ))}
          </div>
          {comp.status_reason && (
            <div className="scg-callout-warn">
              <AlertTriangle size={13} />
              <span>
                {comp.status_reason}
                {comp.status_updated_at ? `（更新：${comp.status_updated_at}）` : ''}
              </span>
            </div>
          )}
        </section>

        {comp.financial_summary && (
          <section className="scg-section">
            <h3 className="scg-section-title">財務與營收摘要</h3>
            <div className="scg-info-box">{comp.financial_summary}</div>
          </section>
        )}

        {/* Product Lines & Generations */}
        <section className="scg-section">
          <div className="scg-section-head">
            <h3 className="scg-section-title">產品線與各世代 ({lines.length})</h3>
            <button
              type="button"
              className="scg-link-btn"
              onClick={() => props.onCreateProductLine(comp.id)}
            >
              <Plus size={13} />
              新增產品線
            </button>
          </div>

          {lines.length === 0 ? (
            <p className="scg-empty-hint">尚未建立產品線。先建立產品線再新增每一代產品即可建立供給連線。</p>
          ) : (
            <div className="scg-pl-stack">
              {lines.map((line) => {
                const cat = lookups.catById.get(line.component_category_id);
                const gens = dataset.product_generations
                  .filter((g) => g.product_line_id === line.id)
                  .sort((a, b) => a.generation_order - b.generation_order);
                return (
                  <div key={line.id} className="scg-pl-block">
                    <div className="scg-pl-head">
                      <div>
                        <div className="scg-pl-name">{line.name}</div>
                        <div className="scg-pl-meta">
                          <Layers size={11} />
                          <span>{cat?.name ?? line.component_category_id}</span>
                          {line.revenue_share_note && <span>· {line.revenue_share_note}</span>}
                        </div>
                      </div>
                      <div className="scg-icon-btn-group">
                        <button
                          type="button"
                          className="scg-btn-icon-xs"
                          title="新增產品世代"
                          onClick={() => props.onCreateProductGen(line.id)}
                        >
                          <Plus size={13} />
                        </button>
                        <button
                          type="button"
                          className="scg-btn-icon-xs"
                          title="編輯產品線"
                          onClick={() => props.onEditProductLine(line)}
                        >
                          <Pencil size={12} />
                        </button>
                        <button
                          type="button"
                          className="scg-btn-icon-xs is-danger"
                          title="刪除產品線"
                          onClick={() => props.onDeleteProductLine(line)}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>

                    <div className="scg-gen-list">
                      {gens.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          className="scg-gen-row-btn"
                          onClick={() => onSelect({ type: 'generation', id: g.id })}
                        >
                          <span className="scg-gen-order">G{g.generation_order}</span>
                          <span className="scg-list-item-main">{g.generation_name}</span>
                          {g.spec_grade && <span className="scg-spec-pill">{g.spec_grade}</span>}
                          <span className={`scg-lifecycle-dot lc-${g.lifecycle_status}`}>
                            {LIFECYCLE_LABELS[g.lifecycle_status]}
                          </span>
                          <ChevronRight size={13} className="scg-muted-icon" />
                        </button>
                      ))}
                      {gens.length === 0 && (
                        <span className="scg-empty-hint-sm">尚無世代資料，點擊上方 + 新增</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {comp.notes_md && (
          <section className="scg-section">
            <h3 className="scg-section-title">研究筆記</h3>
            <div
              className="scg-markdown"
              dangerouslySetInnerHTML={{ __html: renderSafeMarkdown(comp.notes_md) }}
            />
          </section>
        )}
      </div>
    );
  };

  const renderGenerationDetail = (genId: string) => {
    const gen = lookups.pgById.get(genId);
    if (!gen) return null;
    const line = lookups.plById.get(gen.product_line_id);
    const comp = line ? lookups.coById.get(line.company_id) : undefined;
    const cat = line ? lookups.catById.get(line.component_category_id) : undefined;
    const prevGen = gen.prev_generation_id ? lookups.pgById.get(gen.prev_generation_id) : null;
    const siblingGens = dataset.product_generations
      .filter((g) => g.product_line_id === gen.product_line_id && g.id !== gen.id)
      .sort((a, b) => a.generation_order - b.generation_order);

    const incomingEdges = dataset.supply_edges.filter((e) => e.to_product_gen_id === gen.id);
    const outgoingEdges = dataset.supply_edges.filter((e) => e.from_product_gen_id === gen.id);

    const isTierTarget = tierResult?.targetType === 'generation' && tierResult.targetId === gen.id;
    const isSimulatedOrigin = simGenIds.includes(gen.id);

    return (
      <div className="scg-inspector-body">
        <div className="scg-entity-head">
          <div className="scg-entity-eyebrow">
            {comp && (
              <button
                type="button"
                className="scg-crumb-btn"
                onClick={() => onSelect({ type: 'company', id: comp.id })}
              >
                {comp.name} {comp.ticker ? `(${comp.ticker})` : ''}
              </button>
            )}
            <span>/</span>
            <span>{line?.name}</span>
          </div>
          <div className="scg-entity-title-row">
            <div className="scg-title-with-ticker">
              <span className="scg-gen-order-lg">G{gen.generation_order}</span>
              <h2>{gen.generation_name}</h2>
            </div>
            <div className="scg-icon-btn-group">
              <button type="button" className="scg-btn-icon" title="編輯產品世代" onClick={() => props.onEditProductGen(gen)}>
                <Pencil size={14} />
              </button>
              <button type="button" className="scg-btn-icon is-danger" title="刪除產品世代" onClick={() => props.onDeleteProductGen(gen)}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          <div className="scg-tag-row">
            {cat && (
              <span className="scg-tag-xs">
                <Layers size={11} />
                {cat.name}
              </span>
            )}
            {gen.spec_grade && <span className="scg-spec-pill">規格：{gen.spec_grade}</span>}
            <span className={`scg-lifecycle-dot lc-${gen.lifecycle_status}`}>
              {LIFECYCLE_LABELS[gen.lifecycle_status]}
            </span>
            {gen.release_period && <span className="scg-mono-chip">{gen.release_period}</span>}
          </div>
          {gen.spec_tags.length > 0 && (
            <div className="scg-tag-row">
              {gen.spec_tags.map((t) => (
                <span key={t} className="scg-tag-muted">
                  #{t}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="scg-action-bar">
          <button
            type="button"
            className={`scg-btn scg-btn-sm ${isTierTarget ? 'scg-btn-primary' : 'scg-btn-secondary'}`}
            onClick={() => (isTierTarget ? onClearTier() : onRunTier('generation', gen.id))}
          >
            <Crosshair size={14} />
            {isTierTarget ? '取消 Tier 聚焦' : '動態算 Tier 1/2/3'}
          </button>
          <button
            type="button"
            className={`scg-btn scg-btn-sm ${isSimulatedOrigin ? 'scg-btn-danger' : 'scg-btn-danger-outline'}`}
            onClick={() => {
              onToggleSimGen(gen.id);
              onTabChange('simulator');
            }}
          >
            <Flame size={14} />
            {isSimulatedOrigin ? '取消模擬斷鏈' : '模擬此代斷貨'}
          </button>
        </div>

        {/* Generation Diff Section */}
        {(prevGen || siblingGens.length > 0) && (
          <section className="scg-section">
            <div className="scg-section-head">
              <h3 className="scg-section-title">
                <GitCompare size={13} />
                歷代供應鏈比對 (Gen Diff)
              </h3>
              {genDiff && (
                <button type="button" className="scg-link-btn" onClick={onClearGenDiff}>
                  關閉比對
                </button>
              )}
            </div>
            <div className="scg-diff-triggers">
              {prevGen && (
                <button
                  type="button"
                  className="scg-btn scg-btn-secondary scg-btn-sm"
                  onClick={() => onRunGenDiff(prevGen.id, gen.id)}
                >
                  對照前一代「{prevGen.generation_name}」→「{gen.generation_name}」
                </button>
              )}
              {!prevGen &&
                siblingGens.slice(0, 2).map((sib) => (
                  <button
                    key={sib.id}
                    type="button"
                    className="scg-btn scg-btn-secondary scg-btn-sm"
                    onClick={() => onRunGenDiff(gen.id, sib.id)}
                  >
                    對照「{gen.generation_name}」→「{sib.generation_name}」
                  </button>
                ))}
            </div>

            {genDiff && (genDiff.toGenId === gen.id || genDiff.fromGenId === gen.id) && (
              <div className="scg-diff-box">
                <div className="scg-diff-caption">
                  {genDiff.fromGenName} → {genDiff.toGenName}
                </div>
                {genDiff.items.length === 0 ? (
                  <p className="scg-empty-hint-sm">兩代皆無上游供給連線資料。</p>
                ) : (
                  <div className="scg-diff-list">
                    {genDiff.items.map((item) => (
                      <div key={`${item.componentCategoryId}-${item.supplierCompanyId}`} className={`scg-diff-row diff-${item.changeType}`}>
                        <div className="scg-diff-row-top">
                          <span className="scg-diff-company">
                            {item.supplierCompanyName}
                            <small> · {item.componentCategoryName}</small>
                          </span>
                          <span className={`scg-diff-badge badge-${item.changeType}`}>
                            {item.changeType === 'added'
                              ? '新增打入'
                              : item.changeType === 'removed'
                                ? '移除／退場'
                                : item.changeType === 'upgraded'
                                  ? '升級／份額變動'
                                  : item.changeType === 'disrupted'
                                    ? '斷鏈異常'
                                    : '維持續供'}
                          </span>
                        </div>
                        <div className="scg-diff-detail">
                          <span>{item.fromEdge ? `${item.fromEdge.generationName} (${item.fromEdge.sharePct ?? '?'}%)` : '—'}</span>
                          <ArrowRight size={11} />
                          <span>{item.toEdge ? `${item.toEdge.generationName} (${item.toEdge.sharePct ?? '?'}%)` : '—'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* Upstream Suppliers */}
        <section className="scg-section">
          <div className="scg-section-head">
            <h3 className="scg-section-title">上游供給來源 ({incomingEdges.length})</h3>
            <button
              type="button"
              className="scg-link-btn"
              onClick={() => props.onCreateSupplyEdge({ to_product_gen_id: gen.id })}
            >
              <Plus size={13} />
              新增供應商
            </button>
          </div>
          {incomingEdges.length === 0 ? (
            <p className="scg-empty-hint">目前為最上游節點（尚未建立上游供給線）。</p>
          ) : (
            <div className="scg-edge-mini-list">
              {incomingEdges.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  className={`scg-edge-mini-card status-${e.status}`}
                  onClick={() => onSelect({ type: 'edge', edgeId: e.id, underlyingEdgeIds: [e.id] })}
                >
                  <div className="scg-edge-mini-top">
                    <span className="scg-list-item-main">{genLabel(e.from_product_gen_id)}</span>
                    <span className={`scg-role-pill role-${e.supply_role}`}>
                      {ROLE_LABELS[e.supply_role]}
                      {e.share_pct !== null ? ` ${e.share_pct}%` : ''}
                    </span>
                  </div>
                  <div className="scg-edge-mini-meta">
                    <span className={`scg-status-text st-${e.status}`}>{EDGE_STATUS_LABELS[e.status]}</span>
                    <span>{CONFIDENCE_LABELS[e.confidence]}</span>
                    {e.qualification_months !== null && <span>認證 {e.qualification_months}m</span>}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Downstream Customers */}
        <section className="scg-section">
          <div className="scg-section-head">
            <h3 className="scg-section-title">下游供應去向 ({outgoingEdges.length})</h3>
            <button
              type="button"
              className="scg-link-btn"
              onClick={() => props.onCreateSupplyEdge({ from_product_gen_id: gen.id })}
            >
              <Plus size={13} />
              新增客戶
            </button>
          </div>
          {outgoingEdges.length === 0 ? (
            <p className="scg-empty-hint">目前為終端產品（尚未建立下游客戶連線）。</p>
          ) : (
            <div className="scg-edge-mini-list">
              {outgoingEdges.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  className={`scg-edge-mini-card status-${e.status}`}
                  onClick={() => onSelect({ type: 'edge', edgeId: e.id, underlyingEdgeIds: [e.id] })}
                >
                  <div className="scg-edge-mini-top">
                    <span className="scg-list-item-main">{genLabel(e.to_product_gen_id)}</span>
                    <span className={`scg-role-pill role-${e.supply_role}`}>
                      {ROLE_LABELS[e.supply_role]}
                      {e.share_pct !== null ? ` ${e.share_pct}%` : ''}
                    </span>
                  </div>
                  <div className="scg-edge-mini-meta">
                    <span className={`scg-status-text st-${e.status}`}>{EDGE_STATUS_LABELS[e.status]}</span>
                    <span>{CONFIDENCE_LABELS[e.confidence]}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {gen.notes_md && (
          <section className="scg-section">
            <h3 className="scg-section-title">世代研究筆記</h3>
            <div
              className="scg-markdown"
              dangerouslySetInnerHTML={{ __html: renderSafeMarkdown(gen.notes_md) }}
            />
          </section>
        )}
      </div>
    );
  };

  const renderEdgeDetail = (underlyingEdgeIds: string[]) => {
    const edges = underlyingEdgeIds
      .map((id) => lookups.edgeById.get(id))
      .filter((e): e is SupplyEdge => Boolean(e));

    return (
      <div className="scg-inspector-body">
        <div className="scg-entity-head">
          <div className="scg-entity-eyebrow">
            <Link2 size={13} />
            <span>{edges.length > 1 ? `聚合供給連線（共 ${edges.length} 條底層產品世代關係）` : '產品世代供給關係'}</span>
          </div>
          <h2>供給明細</h2>
        </div>

        <div className="scg-edge-detail-stack">
          {edges.map((e) => (
            <div key={e.id} className={`scg-edge-detail-card status-${e.status}`}>
              <div className="scg-edge-endpoints">
                <button
                  type="button"
                  className="scg-crumb-btn"
                  onClick={() => onSelect({ type: 'generation', id: e.from_product_gen_id })}
                >
                  {genLabel(e.from_product_gen_id)}
                </button>
                <ArrowRight size={13} className="scg-muted-icon" />
                <button
                  type="button"
                  className="scg-crumb-btn"
                  onClick={() => onSelect({ type: 'generation', id: e.to_product_gen_id })}
                >
                  {genLabel(e.to_product_gen_id)}
                </button>
              </div>

              <div className="scg-tag-row">
                <span className={`scg-status-pill st-${e.status}`}>{EDGE_STATUS_LABELS[e.status]}</span>
                <span className={`scg-role-pill role-${e.supply_role}`}>
                  {ROLE_LABELS[e.supply_role]}
                  {e.share_pct !== null ? ` · ${e.share_pct}%` : ''}
                </span>
                <span className="scg-tag-xs">{CONFIDENCE_LABELS[e.confidence]}</span>
              </div>

              <dl className="scg-kv-grid">
                <div>
                  <dt>切換難度</dt>
                  <dd>{DIFFICULTY_LABELS[e.switching_difficulty]}</dd>
                </div>
                <div>
                  <dt>認證週期</dt>
                  <dd>{e.qualification_months !== null ? `${e.qualification_months} 個月` : '未標註'}</dd>
                </div>
                <div>
                  <dt>有效期間</dt>
                  <dd>
                    {e.effective_from || '—'} ~ {e.effective_to || '持續中'}
                  </dd>
                </div>
                <div>
                  <dt>來源備註</dt>
                  <dd>
                    {e.source_url ? (
                      <a href={e.source_url} target="_blank" rel="noreferrer" className="scg-ext-link">
                        {e.source_note || '檢視來源'}
                        <ExternalLink size={11} />
                      </a>
                    ) : (
                      e.source_note || '—'
                    )}
                  </dd>
                </div>
              </dl>

              {e.status_reason && (
                <div className="scg-callout-warn">
                  <AlertTriangle size={13} />
                  <span>{e.status_reason}</span>
                </div>
              )}
              {e.notes && <p className="scg-muted-copy-sm">{e.notes}</p>}

              <div className="scg-card-footer-actions">
                <button type="button" className="scg-btn scg-btn-secondary scg-btn-xs" onClick={() => props.onEditSupplyEdge(e)}>
                  <Pencil size={12} />
                  編輯狀態／占比
                </button>
                <button
                  type="button"
                  className="scg-btn scg-btn-danger-outline scg-btn-xs"
                  onClick={() => props.onDeleteSupplyEdge(e)}
                >
                  <Trash2 size={12} />
                  刪除
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderSimulatorTab = () => {
    const hasActiveSim = simCompanyIds.length > 0 || simGenIds.length > 0 || Boolean(disruptionResult);
    return (
      <div className="scg-inspector-body">
        <div className="scg-entity-head">
          <div className="scg-entity-eyebrow">
            <Flame size={13} className="scg-danger-icon" />
            <span>WHAT-IF 供應鏈壓力測試</span>
          </div>
          <div className="scg-entity-title-row">
            <h2>突發斷鏈與替代廠模擬</h2>
            {hasActiveSim && (
              <button type="button" className="scg-link-btn" onClick={onClearSimulation}>
                <RotateCcw size={12} />
                重設
              </button>
            )}
          </div>
          <p className="scg-muted-copy">
            假設某家公司突發財務危機或停工，系統將自動遞迴追蹤受波及的跨產業下游，並依「同品類＋同規格等級」排序推薦潛在替代廠。
          </p>
        </div>

        {/* One-click Realistic Presets */}
        <section className="scg-section">
          <h3 className="scg-section-title">快速情境劇本</h3>
          <div className="scg-preset-stack">
            <button
              type="button"
              className="scg-preset-btn"
              onClick={() => onApplySimPreset(['co_tg'], [])}
            >
              <strong>情境 1：台玻（Low-Dk2 玻纖布）關鍵缺料斷鏈</strong>
              <span>最上游電子級玻纖布停擺 → 連環波及台光電／台燿／聯茂 CCL → 金像電 → 緯創 → 全台 AI 機櫃與智邦 800G</span>
            </button>
            <button
              type="button"
              className="scg-preset-btn"
              onClick={() => onApplySimPreset(['co_unimicron'], [])}
            >
              <strong>情境 2：欣興（AI GPU ABF 載板）產能中斷</strong>
              <span>衝擊 NVIDIA Blackwell B200 封裝供貨，自動比對既有二供（景碩）與同規格替代廠（南電）</span>
            </button>
            <button
              type="button"
              className="scg-preset-btn"
              onClick={() => onApplySimPreset(['co_fortune'], [])}
            >
              <strong>情境 3：華城（500kV AI 資料中心變壓器）交期延遲</strong>
              <span>重電電力基建瓶頸波及中華電信主權 AI IDC 建置，自動檢出同規格替代廠（士電）</span>
            </button>
            <button
              type="button"
              className="scg-preset-btn"
              onClick={() => onApplySimPreset(['co_hiwin'], [])}
            >
              <strong>情境 4：上銀（機器人傳動／諧波減速機）斷鏈</strong>
              <span>波及達明人形機器人與鴻海機器人代工，自動比對盟立諧波與直得微型線軌替代方案</span>
            </button>
            <button
              type="button"
              className="scg-preset-btn"
              onClick={() => onApplySimPreset(['co_wistron'], [])}
            >
              <strong>情境 5：緯創 B200 Compute Board (L6) 中斷</strong>
              <span>檢視中游運算板樞紐如何同時衝擊鴻海、技嘉、緯穎、英業達、華碩五大系統廠</span>
            </button>
            <button
              type="button"
              className="scg-preset-btn"
              onClick={() => onApplySimPreset([], ['pg_tsmc_cowos_l'])}
            >
              <strong>情境 6：台積電 CoWoS-L 獨供瓶頸斷鏈</strong>
              <span>單點致命瓶頸一路傳導至 NVIDIA B200／世芯 ASIC → AI 整機櫃 → 電信 IDC 與航空貨運</span>
            </button>
          </div>
        </section>

        {/* Custom multi-company selection */}
        <section className="scg-section">
          <div className="scg-section-head">
            <h3 className="scg-section-title">自選模擬斷鏈公司 ({simCompanyIds.length})</h3>
            <label className="scg-checkbox-inline">
              <input
                type="checkbox"
                checked={includeRealDisruptions}
                onChange={(e) => onToggleIncludeReal(e.target.checked)}
              />
              疊加資料庫真實斷鏈
            </label>
          </div>

          <input
            type="text"
            className="scg-input scg-input-sm"
            placeholder="篩選公司名稱或股號..."
            value={simSearch}
            onChange={(e) => setSimSearch(e.target.value)}
          />

          <div className="scg-chip-picker">
            {simFilteredCompanies.map((c) => {
              const active = simCompanyIds.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`scg-pick-chip ${active ? 'is-picked' : ''}`}
                  onClick={() => onToggleSimCompany(c.id)}
                >
                  {active && <Flame size={11} />}
                  {c.name}
                </button>
              );
            })}
          </div>

          {simGenIds.length > 0 && (
            <div className="scg-tag-row" style={{ marginTop: 8 }}>
              <span className="scg-meta-label">已模擬斷鏈產品世代：</span>
              {simGenIds.map((gid) => (
                <button
                  key={gid}
                  type="button"
                  className="scg-pick-chip is-picked"
                  onClick={() => onToggleSimGen(gid)}
                >
                  {genLabel(gid)}
                  <X size={11} />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Simulation Results */}
        {disruptionResult ? (
          <>
            <section className="scg-section">
              <div className="scg-section-head">
                <h3 className="scg-section-title">衝擊評估總覽</h3>
                <button
                  type="button"
                  className="scg-btn scg-btn-secondary scg-btn-xs"
                  onClick={() => props.onSaveBookmark('disruption')}
                >
                  <Bookmark size={12} />
                  儲存此劇本
                </button>
              </div>
              <div className="scg-stat-grid">
                <div className="scg-stat-cell stat-critical">
                  <span className="scg-stat-num">{disruptionResult.summary.criticalCount}</span>
                  <span className="scg-stat-lbl">致命停擺</span>
                </div>
                <div className="scg-stat-cell stat-high">
                  <span className="scg-stat-num">{disruptionResult.summary.highCount}</span>
                  <span className="scg-stat-lbl">重大瓶頸</span>
                </div>
                <div className="scg-stat-cell stat-moderate">
                  <span className="scg-stat-num">{disruptionResult.summary.moderateCount}</span>
                  <span className="scg-stat-lbl">可緩衝</span>
                </div>
                <div className="scg-stat-cell stat-cascading">
                  <span className="scg-stat-num">{disruptionResult.summary.cascadingCount}</span>
                  <span className="scg-stat-lbl">下游連帶</span>
                </div>
              </div>
              {disruptionResult.summary.affectedIndustries.length > 0 && (
                <div className="scg-tag-row" style={{ marginTop: 8 }}>
                  <span className="scg-meta-label">波及產業：</span>
                  {disruptionResult.summary.affectedIndustries.map((indName) => (
                    <span key={indName} className="scg-tag-warn">
                      {indName}
                    </span>
                  ))}
                </div>
              )}
            </section>

            <section className="scg-section">
              <h3 className="scg-section-title">斷鏈缺口與推薦替代廠 ({disruptionResult.gaps.length})</h3>
              {disruptionResult.gaps.length === 0 ? (
                <p className="scg-empty-hint">目前條件下無直接受衝擊的下游缺口。</p>
              ) : (
                <div className="scg-gap-stack">
                  {disruptionResult.gaps.map((gap) => (
                    <div key={`${gap.customerProductGenId}-${gap.componentCategoryId}`} className={`scg-gap-card sev-${gap.severity}`}>
                      <div className="scg-gap-head">
                        <button
                          type="button"
                          className="scg-crumb-btn scg-gap-customer"
                          onClick={() => onSelect({ type: 'generation', id: gap.customerProductGenId })}
                        >
                          {gap.customerCompanyName} · {gap.customerGenerationName}
                        </button>
                        <span className={`scg-sev-pill sev-${gap.severity}`}>
                          {SEVERITY_LABELS[gap.severity]}
                        </span>
                      </div>

                      <div className="scg-gap-meta">
                        <span>缺口品類：{gap.componentCategoryName}</span>
                        {gap.requiredSpecGrade && <span className="scg-spec-pill">需規格 {gap.requiredSpecGrade}</span>}
                        {gap.lostSharePctTotal > 0 && (
                          <span className="scg-mono-chip">流失份額 ~{gap.lostSharePctTotal}%</span>
                        )}
                      </div>

                      <div className="scg-gap-lost-list">
                        {gap.lostEdges.map((le) => (
                          <div key={le.edgeId} className="scg-gap-lost-row">
                            <span>
                              中斷來源：<strong>{le.supplierCompanyName}</strong> ({le.supplierGenerationName}) ·{' '}
                              {ROLE_LABELS[le.supplyRole]}
                              {le.qualificationMonths !== null ? ` · 替換認證約 ${le.qualificationMonths} 個月` : ''}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="scg-sub-block">
                        <div className="scg-sub-title">
                          <ShieldCheck size={12} />
                          <span>潛在替代供應商 ({gap.substitutes.length})</span>
                        </div>
                        {gap.substitutes.length === 0 ? (
                          <div className="scg-no-sub-alert">
                            資料庫中查無同品類健康替代廠（高風險單點瓶頸！）
                          </div>
                        ) : (
                          <div className="scg-sub-list">
                            {gap.substitutes.map((sub) => (
                              <div key={sub.productGenId} className="scg-sub-row">
                                <div className="scg-sub-row-info">
                                  <button
                                    type="button"
                                    className="scg-crumb-btn"
                                    onClick={() => onSelect({ type: 'generation', id: sub.productGenId })}
                                  >
                                    <strong>{sub.companyName}</strong> {sub.ticker && <small>({sub.ticker})</small>} ·{' '}
                                    {sub.generationName}
                                  </button>
                                  <div className="scg-tag-row">
                                    <span className={`scg-match-pill match-${sub.matchTier}`}>
                                      {sub.matchTier === 'existing_backup'
                                        ? '既有二供／備援'
                                        : sub.matchTier === 'same_spec'
                                          ? `同規格相容 (${sub.specGrade})`
                                          : `同品類候選 (${sub.specGrade || '不同規格'})`}
                                    </span>
                                    {sub.existingSharePct !== undefined && sub.existingSharePct !== null && (
                                      <span className="scg-mono-chip">現有占比 {sub.existingSharePct}%</span>
                                    )}
                                  </div>
                                </div>
                                {sub.matchTier !== 'existing_backup' && (
                                  <button
                                    type="button"
                                    className="scg-btn scg-btn-secondary scg-btn-xs"
                                    title="建立備援／評估中供給連線"
                                    onClick={() =>
                                      props.onCreateSupplyEdge({
                                        from_product_gen_id: sub.productGenId,
                                        to_product_gen_id: gap.customerProductGenId,
                                        status: 'backup',
                                        supply_role: 'backup',
                                        status_reason: `因 ${gap.lostEdges[0]?.supplierCompanyName ?? '原供應商'} 斷鏈評估替代方案`,
                                      })
                                    }
                                  >
                                    設為備援
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : (
          <div className="scg-empty-sim-card">
            請點選上方情境劇本、勾選任一家公司，或直接點畫布公司卡片右上角的火焰按鈕，即可啟動跨產業斷鏈模擬。
          </div>
        )}
      </div>
    );
  };

  // Build hierarchical breadcrumb trail for page-by-page navigation (Industry > Sub-Industry > Company > Product Gen)
  const pageNavigation = useMemo(() => {
    if (!selection) return null;

    type CrumbItem = {
      key: string;
      label: string;
      target: SelectionTarget;
      isCurrent?: boolean;
    };

    const crumbs: CrumbItem[] = [];
    let levelBadge = '詳情';

    const pushIndustryAncestors = (indId: string, markLastCurrent: boolean) => {
      const ind = lookups.indById.get(indId);
      if (!ind) return;
      if (ind.parent_industry_id) {
        const parent = lookups.indById.get(ind.parent_industry_id);
        if (parent) {
          crumbs.push({
            key: `ind:${parent.id}`,
            label: parent.name,
            target: { type: 'industry', id: parent.id },
          });
        }
      }
      crumbs.push({
        key: `ind:${ind.id}`,
        label: ind.name,
        target: { type: 'industry', id: ind.id },
        isCurrent: markLastCurrent,
      });
    };

    if (selection.type === 'industry') {
      const ind = lookups.indById.get(selection.id);
      levelBadge = ind?.parent_industry_id ? '次產業' : '大產業';
      pushIndustryAncestors(selection.id, true);
    } else if (selection.type === 'company') {
      levelBadge = '公司';
      const co = lookups.coById.get(selection.id);
      if (co) {
        pushIndustryAncestors(co.primary_industry_id, false);
        crumbs.push({
          key: `co:${co.id}`,
          label: co.name,
          target: { type: 'company', id: co.id },
          isCurrent: true,
        });
      }
    } else if (selection.type === 'generation') {
      levelBadge = '產品世代';
      const gen = lookups.pgById.get(selection.id);
      const pl = gen ? lookups.plById.get(gen.product_line_id) : undefined;
      const co = pl ? lookups.coById.get(pl.company_id) : undefined;
      if (co) {
        pushIndustryAncestors(co.primary_industry_id, false);
        crumbs.push({
          key: `co:${co.id}`,
          label: co.name,
          target: { type: 'company', id: co.id },
        });
      }
      if (gen) {
        crumbs.push({
          key: `gen:${gen.id}`,
          label: gen.generation_name,
          target: { type: 'generation', id: gen.id },
          isCurrent: true,
        });
      }
    } else {
      levelBadge = '供給連線';
      crumbs.push({
        key: `edge:${selection.edgeId}`,
        label: '供給明細',
        target: selection,
        isCurrent: true,
      });
    }

    return { crumbs, levelBadge };
  }, [selection, lookups]);

  return (
    <aside className="scg-inspector" aria-label="節點詳情與斷鏈模擬面板">
      <div className="scg-inspector-tabs">
        <button
          type="button"
          className={`scg-tab-btn ${activeTab === 'detail' ? 'is-active' : ''}`}
          onClick={() => onTabChange('detail')}
        >
          詳情與研究
        </button>
        <button
          type="button"
          className={`scg-tab-btn ${activeTab === 'simulator' ? 'is-active' : ''}`}
          onClick={() => onTabChange('simulator')}
        >
          <Flame size={13} />
          斷鏈模擬
          {disruptionResult && disruptionResult.gaps.length > 0 && (
            <span className="scg-tab-count">{disruptionResult.gaps.length}</span>
          )}
        </button>
        {props.onClosePanel && (
          <button
            type="button"
            className="scg-btn-icon scg-inspector-close"
            title="收起詳情面板"
            onClick={props.onClosePanel}
          >
            <X size={15} />
            <span className="scg-mobile-only-label">收起</span>
          </button>
        )}
      </div>

      {/* Page-by-page Back button & hierarchical breadcrumb bar */}
      {activeTab === 'detail' && selection && pageNavigation && (
        <div className="scg-page-nav" aria-label="階層頁面導覽">
          <div className="scg-page-nav-top">
            <button
              type="button"
              id="btn-inspector-back"
              className="scg-page-back-btn"
              onClick={onGoBack}
              title={backLabel ? `返回「${backLabel}」` : '返回上一頁'}
            >
              <ArrowLeft size={14} />
              <span className="scg-page-back-label">
                返回{backLabel ? ` ${backLabel}` : ''}
              </span>
            </button>
            <span className="scg-page-level-pill">{pageNavigation.levelBadge}</span>
          </div>

          {pageNavigation.crumbs.length > 1 && (
            <nav className="scg-page-crumbs" aria-label="目前位置">
              {pageNavigation.crumbs.map((crumb, idx) => (
                <span key={crumb.key} className="scg-page-crumb-wrap">
                  {idx > 0 && <ChevronRight size={12} className="scg-crumb-sep" />}
                  {crumb.isCurrent ? (
                    <span className="scg-page-crumb-current">{crumb.label}</span>
                  ) : (
                    <button
                      type="button"
                      className="scg-page-crumb-link"
                      onClick={() => onSelect(crumb.target)}
                    >
                      {crumb.label}
                    </button>
                  )}
                </span>
              ))}
            </nav>
          )}
        </div>
      )}

      <div ref={scrollWrapRef} className="scg-inspector-scroll">
        {activeTab === 'simulator' ? (
          renderSimulatorTab()
        ) : !selection ? (
          <div className="scg-inspector-empty">
            <h3>點選畫布上任一節點或連線</h3>
            <p>
              你可以展開<strong>大產業框 ⊃ 次產業框 ⊃ 公司框 ⊃ 產品世代</strong>，或點擊任一節點查看：
            </p>
            <ul>
              <li><strong>動態上下游 Tier 分級</strong>：選定任一產品世代（如鴻海 GB200），即時計算跨產業 Tier 1 / 2 / 3。</li>
              <li><strong>歷代供應鏈比對</strong>：比對前一代與這一代（如 H100 vs GB200）誰新增、誰升級、誰退場。</li>
              <li><strong>多裝置即時同步</strong>：使用 Google 帳號登入後，你新增修改的供應鏈與分析書籤將在手機、平板與電腦同步。</li>
            </ul>
            <div className="scg-quick-start-box">
              <span className="scg-meta-label">快速導覽範例（14 大產業全收錄）：</span>
              <button
                type="button"
                className="scg-btn scg-btn-secondary scg-btn-sm"
                onClick={() => {
                  onSelect({ type: 'generation', id: 'pg_lanner_fw_pqc' });
                  onRunTier('generation', 'pg_lanner_fw_pqc');
                }}
              >
                <Crosshair size={13} />
                檢視「立端 PQC 防火牆」上下游動態 Tier
              </button>
              <button
                type="button"
                className="scg-btn scg-btn-secondary scg-btn-sm"
                onClick={() => {
                  onSelect({ type: 'generation', id: 'pg_foxconn_gb200' });
                  onRunTier('generation', 'pg_foxconn_gb200');
                }}
              >
                <Crosshair size={13} />
                檢視「鴻海 GB200」動態 Tier 分級
              </button>
              <button
                type="button"
                className="scg-btn scg-btn-secondary scg-btn-sm"
                onClick={() => {
                  onSelect({ type: 'generation', id: 'pg_yulon_n7' });
                  onRunTier('generation', 'pg_yulon_n7');
                }}
              >
                <Crosshair size={13} />
                檢視「裕隆電動車」跨 7 產業動態 Tier
              </button>
              <button
                type="button"
                className="scg-btn scg-btn-danger-outline scg-btn-sm"
                onClick={() => {
                  onApplySimPreset(['co_tg'], []);
                  onTabChange('simulator');
                }}
              >
                <Flame size={13} />
                模擬「台玻 Low-Dk2」跨產業斷鏈影響
              </button>
            </div>

            {props.savedAnalyses.length > 0 && (
              <div className="scg-quick-start-box" style={{ marginTop: 12 }}>
                <span className="scg-meta-label">
                  <Bookmark size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  我的跨裝置分析書籤 ({props.savedAnalyses.length})
                </span>
                <div className="scg-bookmark-list">
                  {props.savedAnalyses.map((bm) => (
                    <div key={bm.id} className="scg-bookmark-row">
                      <button
                        type="button"
                        className="scg-bookmark-open"
                        onClick={() => props.onApplyBookmark(bm)}
                      >
                        <span className="scg-bookmark-title">{bm.title}</span>
                        <span className="scg-bookmark-kind">
                          {bm.kind === 'tier' ? '動態 Tier' : '斷鏈模擬'}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="scg-btn-icon is-danger"
                        title="刪除書籤"
                        onClick={() => props.onDeleteBookmark(bm.id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : selection.type === 'industry' ? (
          renderIndustryDetail(selection.id)
        ) : selection.type === 'company' ? (
          renderCompanyDetail(selection.id)
        ) : selection.type === 'generation' ? (
          renderGenerationDetail(selection.id)
        ) : (
          renderEdgeDetail(selection.underlyingEdgeIds)
        )}
      </div>
    </aside>
  );
}
