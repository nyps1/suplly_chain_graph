import { Handle, Position, type NodeProps } from '@xyflow/react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Crosshair,
  Flame,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { memo } from 'react';
import type {
  CompanyNodeData,
  IndustryNodeData,
  ProductGenNodeData,
} from '../utils/layoutEngine';
import { formatTierBadge, HEALTH_LABELS, LIFECYCLE_LABELS, SEVERITY_LABELS } from '../utils/labels';

function focusRelationClass(rel: IndustryNodeData['focusRelation']): string {
  if (rel === 'upstream') return 'is-neighbor-up';
  if (rel === 'downstream') return 'is-neighbor-down';
  if (rel === 'both') return 'is-neighbor-both';
  if (rel === 'self') return 'is-focused';
  return '';
}

export const IndustryNode = memo(function IndustryNode({ id, data }: NodeProps) {
  const d = data as IndustryNodeData;
  const ind = d.industry;

  return (
    <div
      className={[
        'scg-ind-node',
        d.isTopLevel ? 'scg-ind-top' : 'scg-ind-sub',
        d.isExpanded ? 'is-expanded' : 'is-collapsed',
        d.dimmed ? 'is-dimmed' : '',
        d.softDimmed ? 'is-soft-dimmed' : '',
        d.isSelected ? 'is-selected' : '',
        focusRelationClass(d.focusRelation),
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ '--ind-color': ind.color } as React.CSSProperties}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="scg-handle scg-handle-region"
        isConnectable={false}
      />
      <div className="scg-ind-header">
        <button
          type="button"
          className="scg-collapse-btn"
          title={d.isExpanded ? '收合產業框' : '展開產業框'}
          onClick={(e) => {
            e.stopPropagation();
            d.onToggleExpand(id);
          }}
        >
          {d.isExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
        </button>
        <span className="scg-ind-swatch" />
        <div className="scg-ind-title-group">
          <span className="scg-ind-title" title={ind.name}>{ind.name}</span>
        </div>
        <div className="scg-ind-metrics">
          <span className="scg-mono-chip">{d.companyCount} 公司</span>
          <span className="scg-mono-chip">{d.genCount} 世代</span>
          {d.disruptedCount > 0 && (
            <span className="scg-alert-chip" title="包含風險預警或模擬受影響公司">
              <AlertTriangle size={11} />
              {d.disruptedCount}
            </span>
          )}
        </div>
      </div>

      {!d.isExpanded && (
        <div className="scg-ind-collapsed-body">
          <p className="scg-ind-desc">{ind.description || '點擊左側箭頭展開查看內部公司與產品世代'}</p>
        </div>
      )}

      <Handle
        type="source"
        position={Position.Right}
        className="scg-handle scg-handle-region"
        isConnectable={false}
      />
    </div>
  );
});

export const CompanyNode = memo(function CompanyNode({ id, data }: NodeProps) {
  const d = data as CompanyNodeData;
  const c = d.company;

  const healthClass =
    d.disruptionRole === 'origin' || c.health_status === 'disrupted' || c.health_status === 'bankrupt'
      ? 'state-critical'
      : d.disruptionRole === 'critical'
        ? 'state-critical'
        : d.disruptionRole === 'high'
          ? 'state-high'
          : d.disruptionRole === 'cascading' || d.disruptionRole === 'moderate' || c.health_status === 'warning'
            ? 'state-warning'
            : d.isSubstituteMatch
              ? 'state-substitute'
              : '';

  const isUsStock = c.market === 'US';

  return (
    <div
      className={[
        'scg-company-node',
        isUsStock ? 'is-us-stock' : '',
        d.isExpanded ? 'is-expanded' : 'is-collapsed',
        healthClass,
        d.dimmed ? 'is-dimmed' : '',
        d.softDimmed ? 'is-soft-dimmed' : '',
        d.isSelected ? 'is-selected' : '',
        focusRelationClass(d.focusRelation),
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ '--ind-color': d.primaryIndustryColor } as React.CSSProperties}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="scg-handle scg-handle-company"
        isConnectable={false}
      />

      <div className="scg-company-header">
        <button
          type="button"
          className="scg-collapse-btn"
          title={d.isExpanded ? '收合公司產品世代' : '展開公司產品世代'}
          onClick={(e) => {
            e.stopPropagation();
            d.onToggleExpand(id);
          }}
        >
          {d.isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>

        <div className="scg-company-title-wrap">
          <div className="scg-company-name-row">
            <span className={`scg-health-dot dot-${c.health_status}`} title={HEALTH_LABELS[c.health_status]} />
            <span className="scg-company-name">{c.name}</span>
            {c.ticker && (
              <span className={`scg-ticker ${isUsStock ? 'is-us-ticker' : ''}`} title={isUsStock ? '美股上市廠商 (US)' : undefined}>
                {c.ticker}
              </span>
            )}
          </div>
          <div className="scg-company-meta-row">
            <span>{d.lineCount} 產品線 · {d.genCount} 世代</span>
            {d.secondaryIndustryNames.length > 0 && (
              <span className="scg-cross-tag" title={`跨產業標籤：${d.secondaryIndustryNames.join('、')}`}>
                跨 {d.secondaryIndustryNames.length} 產業
              </span>
            )}
          </div>
        </div>

        <div className="scg-company-quick-actions">
          <button
            type="button"
            className="scg-mini-icon-btn"
            title="以此公司為焦點動態計算上下游 Tier"
            onClick={(e) => {
              e.stopPropagation();
              d.onQuickTier(c.id);
            }}
          >
            <Crosshair size={13} />
          </button>
          <button
            type="button"
            className={`scg-mini-icon-btn ${d.disruptionRole === 'origin' ? 'is-danger-active' : ''}`}
            title="一鍵模擬此公司突發斷鏈（財務／停工）"
            onClick={(e) => {
              e.stopPropagation();
              d.onQuickSimulate(c.id);
            }}
          >
            <Flame size={13} />
          </button>
        </div>
      </div>

      {/* Contextual status ribbon */}
      {(d.tierBadge !== null || d.disruptionRole || d.isSubstituteMatch) && (
        <div className="scg-badge-strip">
          {d.tierBadge !== null && (
            <span className={`scg-tier-pill ${d.tierBadge === 0 ? 'tier-target' : d.tierBadge < 0 ? 'tier-up' : 'tier-down'}`}>
              {formatTierBadge(d.tierBadge)}
            </span>
          )}
          {d.disruptionRole === 'origin' && (
            <span className="scg-sev-pill sev-origin">斷鏈起點</span>
          )}
          {d.disruptionRole && d.disruptionRole !== 'origin' && (
            <span className={`scg-sev-pill sev-${d.disruptionRole}`}>
              {SEVERITY_LABELS[d.disruptionRole]}
            </span>
          )}
          {d.isSubstituteMatch && (
            <span className="scg-sub-pill">
              <ShieldCheck size={11} />
              潛在替代廠
            </span>
          )}
        </div>
      )}

      <Handle
        type="source"
        position={Position.Right}
        className="scg-handle scg-handle-company"
        isConnectable={false}
      />
    </div>
  );
});

export const ProductGenNode = memo(function ProductGenNode({ data }: NodeProps) {
  const d = data as ProductGenNodeData;
  const g = d.generation;

  const stateClass =
    d.disruptionRole === 'origin' || g.lifecycle_status === 'disrupted'
      ? 'state-critical'
      : d.disruptionRole === 'critical'
        ? 'state-critical'
        : d.disruptionRole === 'high'
          ? 'state-high'
          : d.disruptionRole === 'cascading' || d.disruptionRole === 'moderate'
            ? 'state-warning'
            : d.isSubstituteMatch
              ? 'state-substitute'
              : '';

  return (
    <div
      className={[
        'scg-gen-node',
        stateClass,
        d.dimmed ? 'is-dimmed' : '',
        d.softDimmed ? 'is-soft-dimmed' : '',
        d.isSelected ? 'is-selected' : '',
        focusRelationClass(d.focusRelation),
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="scg-handle scg-handle-gen"
        title="拖曳連入：新增上游供應商"
      />

      <div className="scg-gen-top">
        <span className="scg-gen-order">G{g.generation_order}</span>
        <span className="scg-gen-name" title={g.generation_name}>
          {g.generation_name}
        </span>
        {g.spec_grade && <span className="scg-spec-pill">{g.spec_grade}</span>}
      </div>

      <div className="scg-gen-bottom">
        <span className="scg-gen-cat" title={d.category.name}>
          <Layers size={11} />
          {d.category.name}
        </span>
        <span className={`scg-lifecycle-dot lc-${g.lifecycle_status}`}>
          {LIFECYCLE_LABELS[g.lifecycle_status]}
        </span>
      </div>

      {(d.tierBadge !== null || d.disruptionRole || d.isSubstituteMatch) && (
        <div className="scg-gen-float-badges">
          {d.tierBadge !== null && (
            <span className={`scg-tier-pill-xs ${d.tierBadge === 0 ? 'tier-target' : d.tierBadge < 0 ? 'tier-up' : 'tier-down'}`}>
              {formatTierBadge(d.tierBadge)}
            </span>
          )}
          {d.disruptionRole === 'origin' && <span className="scg-sev-pill-xs sev-origin">斷鏈</span>}
          {d.disruptionRole && d.disruptionRole !== 'origin' && (
            <span className={`scg-sev-pill-xs sev-${d.disruptionRole}`}>
              {SEVERITY_LABELS[d.disruptionRole]}
            </span>
          )}
          {d.isSubstituteMatch && <span className="scg-sub-pill-xs">同規格替代</span>}
        </div>
      )}

      <Handle
        type="source"
        position={Position.Right}
        className="scg-handle scg-handle-gen"
        title="拖曳拉線：建立供給關係到其他產品世代"
      />
    </div>
  );
});

export const customNodeTypes = {
  industryNode: IndustryNode,
  companyNode: CompanyNode,
  generationNode: ProductGenNode,
};
