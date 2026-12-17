import {
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Connection,
  type EdgeMouseHandler,
  type NodeMouseHandler,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Building2,
  Crosshair,
  Database,
  FileSpreadsheet,
  Flame,
  FolderTree,
  GitBranch,
  Layers,
  Link2,
  Maximize2,
  PanelRightOpen,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  Company,
  CompanyHealthStatus,
  ComponentCategory,
  DisruptionSimulationResult,
  FullGraphDataset,
  GenerationDiffResult,
  Industry,
  ProductGeneration,
  ProductLine,
  SupplyEdge,
  TierResult,
} from '../shared/types';
import { api } from './api/client';
import { CsvSheetsModal } from './components/CsvSheetsModal';
import { EditorModals, type EditorModalState } from './components/EditorModals';
import { customNodeTypes } from './components/GraphNodes';
import { InspectorPanel, type SelectionTarget } from './components/InspectorPanel';
import { SchemaModal } from './components/SchemaModal';
import {
  buildNestedGraphElements,
  type AggregatedEdgeData,
  type AppGraphEdge,
  type AppGraphNode,
} from './utils/layoutEngine';

const EMPTY_DATASET: FullGraphDataset = {
  industries: [],
  component_categories: [],
  companies: [],
  product_lines: [],
  product_generations: [],
  supply_edges: [],
};

function SupplyChainWorkbench() {
  const { fitView } = useReactFlow();

  const [dataset, setDataset] = useState<FullGraphDataset>(EMPTY_DATASET);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Canvas expand/collapse state
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const initializedRef = useRef(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterIndustryId, setFilterIndustryId] = useState('');
  const [showHistoricalEdges, setShowHistoricalEdges] = useState(false);

  // Selection & Inspector
  const [selection, setSelection] = useState<SelectionTarget>(null);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [inspectorTab, setInspectorTab] = useState<'detail' | 'simulator'>('detail');

  // Analysis states: Dynamic Tier, Generation Diff, Disruption Simulator
  const [tierResult, setTierResult] = useState<TierResult | null>(null);
  const [genDiff, setGenDiff] = useState<GenerationDiffResult | null>(null);
  const [simCompanyIds, setSimCompanyIds] = useState<string[]>([]);
  const [simGenIds, setSimGenIds] = useState<string[]>([]);
  const [includeRealDisruptions, setIncludeRealDisruptions] = useState(true);
  const [disruptionResult, setDisruptionResult] = useState<DisruptionSimulationResult | null>(null);

  // Modals & Dropdowns
  const [editorModal, setEditorModal] = useState<EditorModalState>(null);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [schemaModalOpen, setSchemaModalOpen] = useState(false);

  const showToast = useCallback((text: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ kind, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const loadGraph = useCallback(async () => {
    try {
      const ds = await api.getGraph();
      setDataset(ds);
      if (!initializedRef.current) {
        // For large multi-industry maps (>40 companies), start in macro top-level industry overview
        const initialExpanded =
          ds.companies.length > 40
            ? new Set<string>()
            : new Set<string>(ds.industries.map((i) => `ind:${i.id}`));
        setExpandedIds(initialExpanded);
        initializedRef.current = true;
        setTimeout(() => fitView({ padding: 0.12, duration: 350 }), 120);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : '無法讀取資料庫', 'err');
    } finally {
      setLoading(false);
    }
  }, [fitView, showToast]);

  useEffect(() => {
    loadGraph();
  }, [loadGraph]);

  // Re-run disruption simulation whenever simulation targets or dataset change
  useEffect(() => {
    if (simCompanyIds.length === 0 && simGenIds.length === 0) {
      setDisruptionResult(null);
      return;
    }
    let cancelled = false;
    api
      .simulateDisruption({
        disruptedCompanyIds: simCompanyIds,
        disruptedProductGenIds: simGenIds,
        disruptedEdgeIds: [],
        includeRealDisruptions,
      })
      .then((res) => {
        if (!cancelled) setDisruptionResult(res);
      })
      .catch((err) => {
        if (!cancelled) showToast(err instanceof Error ? err.message : '斷鏈模擬失敗', 'err');
      });
    return () => {
      cancelled = true;
    };
  }, [simCompanyIds, simGenIds, includeRealDisruptions, dataset, showToast]);

  const ensureCompanyExpanded = useCallback(
    (companyIds: string[]) => {
      setExpandedIds((prev) => {
        const next = new Set(prev);
        const indById = new Map(dataset.industries.map((i) => [i.id, i]));
        for (const cid of companyIds) {
          const comp = dataset.companies.find((c) => c.id === cid);
          if (!comp) continue;
          const ind = indById.get(comp.primary_industry_id);
          if (ind?.parent_industry_id) next.add(`ind:${ind.parent_industry_id}`);
          next.add(`ind:${comp.primary_industry_id}`);
          next.add(`co:${cid}`);
        }
        return next;
      });
    },
    [dataset],
  );

  const handleToggleExpand = useCallback((nodeId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  }, []);

  const setDepthPreset = useCallback(
    (level: 'industries' | 'companies' | 'generations') => {
      if (level === 'industries') {
        setExpandedIds(new Set());
      } else if (level === 'companies') {
        setExpandedIds(new Set(dataset.industries.map((i) => `ind:${i.id}`)));
      } else {
        setExpandedIds(
          new Set([
            ...dataset.industries.map((i) => `ind:${i.id}`),
            ...dataset.companies.map((c) => `co:${c.id}`),
          ]),
        );
      }
      setTimeout(() => fitView({ padding: 0.1, duration: 350 }), 80);
    },
    [dataset, fitView],
  );

  const handleRunTier = useCallback(
    async (targetType: 'company' | 'generation', targetId: string) => {
      try {
        const res = await api.getTiers(targetType, targetId, showHistoricalEdges);
        setTierResult(res);
        // Clear simulation so focus stays crisp
        setSimCompanyIds([]);
        setSimGenIds([]);
        setDisruptionResult(null);
        // Expand participating companies if generation-level focus
        if (targetType === 'generation') {
          ensureCompanyExpanded(Object.keys(res.companyTiers));
        }
        showToast('已完成動態上下游 Tier 分級計算');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Tier 計算失敗', 'err');
      }
    },
    [showHistoricalEdges, ensureCompanyExpanded, showToast],
  );

  const handleQuickTierCompany = useCallback(
    (companyId: string) => {
      setSelection({ type: 'company', id: companyId });
      setInspectorOpen(true);
      setInspectorTab('detail');
      handleRunTier('company', companyId);
    },
    [handleRunTier],
  );

  const handleToggleSimCompany = useCallback((companyId: string) => {
    setTierResult(null);
    setSimCompanyIds((prev) =>
      prev.includes(companyId) ? prev.filter((id) => id !== companyId) : [...prev, companyId],
    );
  }, []);

  const handleToggleSimGen = useCallback((genId: string) => {
    setTierResult(null);
    setSimGenIds((prev) =>
      prev.includes(genId) ? prev.filter((id) => id !== genId) : [...prev, genId],
    );
  }, []);

  const handleQuickSimulateCompany = useCallback(
    (companyId: string) => {
      setTierResult(null);
      setInspectorOpen(true);
      setInspectorTab('simulator');
      setSimCompanyIds((prev) =>
        prev.includes(companyId) ? prev.filter((id) => id !== companyId) : [...prev, companyId],
      );
      ensureCompanyExpanded([companyId]);
    },
    [ensureCompanyExpanded],
  );

  const handleFilterIndustryChange = useCallback(
    (indId: string) => {
      setFilterIndustryId(indId);
      if (!indId) {
        if (dataset.companies.length > 40) {
          setExpandedIds(new Set());
        }
      } else {
        const indById = new Map(dataset.industries.map((i) => [i.id, i]));
        const target = indById.get(indId);
        const next = new Set<string>();
        if (target) {
          if (target.parent_industry_id) {
            next.add(`ind:${target.parent_industry_id}`);
            next.add(`ind:${target.id}`);
          } else {
            next.add(`ind:${target.id}`);
            for (const child of dataset.industries) {
              if (child.parent_industry_id === target.id) {
                next.add(`ind:${child.id}`);
              }
            }
          }
        }
        setExpandedIds(next);
      }
      setTimeout(() => fitView({ padding: 0.12, duration: 320 }), 90);
    },
    [dataset, fitView],
  );

  const handleApplySimPreset = useCallback(
    (companyIds: string[], genIds: string[]) => {
      setTierResult(null);
      setSimCompanyIds(companyIds);
      setSimGenIds(genIds);
      setInspectorOpen(true);
      setInspectorTab('simulator');
      // Expand companies involved so user can see exact generation links if desired
      const plById = new Map(dataset.product_lines.map((l) => [l.id, l]));
      const genCompIds = genIds
        .map((gid) => {
          const g = dataset.product_generations.find((x) => x.id === gid);
          return g ? plById.get(g.product_line_id)?.company_id : undefined;
        })
        .filter((x): x is string => Boolean(x));
      ensureCompanyExpanded([...companyIds, ...genCompIds]);
      setTimeout(() => fitView({ padding: 0.12, duration: 350 }), 110);
    },
    [dataset, ensureCompanyExpanded, fitView],
  );

  const handleClearSimulation = useCallback(() => {
    setSimCompanyIds([]);
    setSimGenIds([]);
    setDisruptionResult(null);
  }, []);

  const handleRunGenDiff = useCallback(
    async (fromGenId: string, toGenId: string) => {
      try {
        const res = await api.getGenerationDiff(fromGenId, toGenId);
        setGenDiff(res);
      } catch (err) {
        showToast(err instanceof Error ? err.message : '歷代比對失敗', 'err');
      }
    },
    [showToast],
  );

  // Collect all substitute generation IDs from active disruption simulation to highlight on canvas
  const highlightSubstituteGenIds = useMemo(() => {
    const s = new Set<string>();
    if (!disruptionResult) return s;
    for (const gap of disruptionResult.gaps) {
      for (const sub of gap.substitutes) {
        if (sub.matchTier === 'existing_backup' || sub.matchTier === 'same_spec') {
          s.add(sub.productGenId);
        }
      }
    }
    return s;
  }, [disruptionResult]);

  const selectedNodeId =
    selection?.type === 'industry'
      ? `ind:${selection.id}`
      : selection?.type === 'company'
        ? `co:${selection.id}`
        : selection?.type === 'generation'
          ? `gen:${selection.id}`
          : null;

  const selectedEdgeId = selection?.type === 'edge' ? selection.edgeId : null;

  const { nodes, edges } = useMemo(
    () =>
      buildNestedGraphElements(
        dataset,
        {
          expandedIds,
          searchQuery,
          filterIndustryId,
          showHistoricalEdges,
          showEolGenerations: true,
          tierResult,
          disruptionResult,
          selectedNodeId,
          selectedEdgeId,
          highlightSubstituteGenIds,
        },
        {
          onToggleExpand: handleToggleExpand,
          onQuickSimulate: handleQuickSimulateCompany,
          onQuickTier: handleQuickTierCompany,
        },
      ),
    [
      dataset,
      expandedIds,
      searchQuery,
      filterIndustryId,
      showHistoricalEdges,
      tierResult,
      disruptionResult,
      selectedNodeId,
      selectedEdgeId,
      highlightSubstituteGenIds,
      handleToggleExpand,
      handleQuickSimulateCompany,
      handleQuickTierCompany,
    ],
  );

  const handleNodeClick: NodeMouseHandler<AppGraphNode> = useCallback((_e, node) => {
    setInspectorOpen(true);
    setInspectorTab('detail');
    if (node.id.startsWith('ind:')) {
      setSelection({ type: 'industry', id: node.id.slice(4) });
    } else if (node.id.startsWith('co:')) {
      setSelection({ type: 'company', id: node.id.slice(3) });
    } else if (node.id.startsWith('gen:')) {
      setSelection({ type: 'generation', id: node.id.slice(4) });
    }
  }, []);

  const handleEdgeClick: EdgeMouseHandler<AppGraphEdge> = useCallback((_e, edge) => {
    const d = edge.data as AggregatedEdgeData | undefined;
    setInspectorOpen(true);
    setInspectorTab('detail');
    setSelection({
      type: 'edge',
      edgeId: edge.id,
      underlyingEdgeIds: d?.underlyingEdgeIds ?? [edge.id],
    });
  }, []);

  // Drag from product generation handle -> open pre-filled Supply Edge modal!
  const handleConnect = useCallback(
    (conn: Connection) => {
      if (!conn.source?.startsWith('gen:') || !conn.target?.startsWith('gen:')) {
        showToast('請展開公司後，從「產品世代」節點之間拖曳建立供給連線', 'err');
        return;
      }
      setEditorModal({
        kind: 'supply_edge',
        initial: {
          from_product_gen_id: conn.source.slice(4),
          to_product_gen_id: conn.target.slice(4),
        },
      });
    },
    [showToast],
  );

  // --- CRUD Handlers ---

  const handleSaveIndustry = async (data: Partial<Industry>, editId?: string) => {
    if (editId) {
      await api.updateIndustry(editId, data);
      showToast('已更新產業分類');
    } else {
      const created = await api.createIndustry(data);
      setExpandedIds((prev) => new Set([...prev, `ind:${created.id}`]));
      showToast(`已新增產業「${created.name}」`);
    }
    await loadGraph();
  };

  const handleDeleteIndustry = async (ind: Industry) => {
    if (!window.confirm(`確定要刪除產業「${ind.name}」嗎？`)) return;
    try {
      await api.deleteIndustry(ind.id);
      setSelection(null);
      showToast(`已刪除產業「${ind.name}」`);
      await loadGraph();
    } catch (err) {
      showToast(err instanceof Error ? err.message : '刪除失敗', 'err');
    }
  };

  const handleSaveCategory = async (data: Partial<ComponentCategory>, editId?: string) => {
    if (editId) {
      await api.updateCategory(editId, data);
      showToast('已更新標準品類');
    } else {
      const created = await api.createCategory(data);
      showToast(`已新增零組件品類「${created.name}」`);
    }
    await loadGraph();
  };

  const handleSaveCompany = async (data: Partial<Company>, editId?: string) => {
    if (editId) {
      await api.updateCompany(editId, data);
      showToast('已更新公司資料');
    } else {
      const created = await api.createCompany(data);
      setSelection({ type: 'company', id: created.id });
      showToast(`已新增公司「${created.name}」`);
    }
    await loadGraph();
  };

  const handleDeleteCompany = async (comp: Company) => {
    if (!window.confirm(`確定刪除公司「${comp.name}」及其所有產品世代與供給連線嗎？`)) return;
    await api.deleteCompany(comp.id);
    setSelection(null);
    showToast(`已刪除公司「${comp.name}」`);
    await loadGraph();
  };

  const handleQuickHealthUpdate = async (comp: Company, status: CompanyHealthStatus) => {
    await api.updateCompany(comp.id, {
      ...comp,
      health_status: status,
      status_updated_at: new Date().toISOString().slice(0, 10),
    });
    showToast(`已更新「${comp.name}」營運狀態`);
    await loadGraph();
  };

  const handleSaveProductLine = async (data: Partial<ProductLine>, editId?: string) => {
    if (editId) {
      await api.updateProductLine(editId, data);
      showToast('已更新產品線');
    } else {
      const created = await api.createProductLine(data);
      showToast(`已新增產品線「${created.name}」`);
    }
    await loadGraph();
  };

  const handleDeleteProductLine = async (line: ProductLine) => {
    if (!window.confirm(`確定刪除產品線「${line.name}」及其所有世代？`)) return;
    await api.deleteProductLine(line.id);
    showToast(`已刪除產品線「${line.name}」`);
    await loadGraph();
  };

  const handleSaveProductGen = async (data: Partial<ProductGeneration>, editId?: string) => {
    if (editId) {
      await api.updateProductGen(editId, data);
      showToast('已更新產品世代');
    } else {
      const created = await api.createProductGen(data);
      setSelection({ type: 'generation', id: created.id });
      const pl = dataset.product_lines.find((l) => l.id === created.product_line_id);
      if (pl) ensureCompanyExpanded([pl.company_id]);
      showToast(`已新增產品世代「${created.generation_name}」`);
    }
    await loadGraph();
  };

  const handleDeleteProductGen = async (gen: ProductGeneration) => {
    if (!window.confirm(`確定刪除產品世代「${gen.generation_name}」及其所有供給連線？`)) return;
    await api.deleteProductGen(gen.id);
    setSelection(null);
    showToast(`已刪除世代「${gen.generation_name}」`);
    await loadGraph();
  };

  const handleSaveSupplyEdge = async (data: Partial<SupplyEdge>, editId?: string) => {
    if (editId) {
      await api.updateSupplyEdge(editId, data);
      showToast('已更新供給連線');
    } else {
      const created = await api.createSupplyEdge(data);
      setSelection({ type: 'edge', edgeId: created.id, underlyingEdgeIds: [created.id] });
      showToast('已建立產品世代供給關係');
    }
    await loadGraph();
  };

  const handleDeleteSupplyEdge = async (edge: SupplyEdge) => {
    if (!window.confirm('確定刪除此條供給連線嗎？')) return;
    await api.deleteSupplyEdge(edge.id);
    setSelection(null);
    showToast('已刪除供給連線');
    await loadGraph();
  };

  const handleResetSeed = async () => {
    if (!window.confirm('將資料庫重設回預設的「半導體 × PCB × AI 伺服器 × 網通光通訊」範例資料嗎？')) {
      return;
    }
    const res = await api.resetSeed();
    setDataset(res.dataset);
    setTierResult(null);
    handleClearSimulation();
    setSelection(null);
    setExpandedIds(new Set(res.dataset.industries.map((i) => `ind:${i.id}`)));
    showToast('已重設範例資料庫');
    setTimeout(() => fitView({ padding: 0.12, duration: 350 }), 100);
  };

  const topIndustries = useMemo(
    () => dataset.industries.filter((i) => !i.parent_industry_id),
    [dataset.industries],
  );

  const tierTargetLabel = useMemo(() => {
    if (!tierResult) return '';
    if (tierResult.targetType === 'company') {
      return dataset.companies.find((c) => c.id === tierResult.targetId)?.name ?? tierResult.targetId;
    }
    const g = dataset.product_generations.find((x) => x.id === tierResult.targetId);
    const pl = g ? dataset.product_lines.find((l) => l.id === g.product_line_id) : undefined;
    const co = pl ? dataset.companies.find((c) => c.id === pl.company_id) : undefined;
    return g ? `${co?.name ?? ''} ${g.generation_name}` : tierResult.targetId;
  }, [tierResult, dataset]);

  return (
    <div className="scg-app">
      {/* Top Command Bar */}
      <header className="scg-topbar">
        <div className="scg-brand">
          <div className="scg-brand-mark" aria-hidden="true">
            <GitBranch size={17} />
          </div>
          <div>
            <h1 className="scg-app-title">Supply Chain Graph</h1>
            <div className="scg-app-subtitle">
              {topIndustries.length} 大產業 · {dataset.companies.length} 公司 ·{' '}
              {dataset.product_generations.length} 產品世代 · {dataset.supply_edges.length} 供給線
            </div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="scg-toolbar-center">
          <div className="scg-search-box">
            <Search size={14} className="scg-search-icon" />
            <input
              id="scg-global-search"
              type="text"
              className="scg-search-input"
              placeholder="搜尋公司、股號、世代或規格 (如 M8, CoWoS)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button type="button" className="scg-clear-x" onClick={() => setSearchQuery('')}>
                <X size={13} />
              </button>
            )}
          </div>

          <select
            id="scg-industry-filter"
            className="scg-select-compact"
            aria-label="篩選關聯產業"
            value={filterIndustryId}
            onChange={(e) => handleFilterIndustryChange(e.target.value)}
          >
            <option value="">
              全部產業 ({dataset.industries.filter((i) => !i.parent_industry_id).length} 大類 / {dataset.companies.length} 家)
            </option>
            {dataset.industries
              .filter((i) => !i.parent_industry_id)
              .sort((a, b) => a.sort_order - b.sort_order)
              .flatMap((top) => [
                <option key={top.id} value={top.id}>
                  {top.name}
                </option>,
                ...dataset.industries
                  .filter((s) => s.parent_industry_id === top.id)
                  .sort((a, b) => a.sort_order - b.sort_order)
                  .map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      ↳ {sub.name}
                    </option>
                  )),
              ])}
          </select>

          <div className="scg-depth-group" role="group" aria-label="展開層級預設">
            <button
              type="button"
              id="btn-depth-industries"
              className="scg-depth-btn"
              onClick={() => setDepthPreset('industries')}
              title="全部收合：僅顯示宏觀大產業與跨產業彙總流向"
            >
              大產業總覽
            </button>
            <button
              type="button"
              id="btn-depth-companies"
              className="scg-depth-btn"
              onClick={() => setDepthPreset('companies')}
              title="展開大產業與次產業，顯示所有公司"
            >
              展開至公司
            </button>
            <button
              type="button"
              id="btn-depth-generations"
              className="scg-depth-btn"
              onClick={() => setDepthPreset('generations')}
              title="全展開至每一代產品節點（可直接拖曳拉線）"
            >
              展開至世代
            </button>
          </div>
        </div>

        {/* Right Controls */}
        <div className="scg-toolbar-right">
          <button
            type="button"
            id="btn-open-simulator"
            className={`scg-btn scg-btn-sm ${disruptionResult ? 'scg-btn-danger' : 'scg-btn-danger-outline'}`}
            onClick={() => {
              setInspectorOpen(true);
              setInspectorTab('simulator');
            }}
          >
            <Flame size={14} />
            斷鏈模擬
            {simCompanyIds.length + simGenIds.length > 0 && (
              <span className="scg-btn-count">{simCompanyIds.length + simGenIds.length}</span>
            )}
          </button>

          <div className="scg-dropdown-wrap">
            <button
              type="button"
              id="btn-add-menu"
              className="scg-btn scg-btn-primary scg-btn-sm"
              onClick={() => setCreateMenuOpen((o) => !o)}
            >
              <Plus size={14} />
              新增資料
            </button>
            {createMenuOpen && (
              <div className="scg-dropdown-menu" onMouseLeave={() => setCreateMenuOpen(false)}>
                <button
                  type="button"
                  onClick={() => {
                    setCreateMenuOpen(false);
                    setEditorModal({ kind: 'industry' });
                  }}
                >
                  <FolderTree size={14} />
                  新增產業／次產業框
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCreateMenuOpen(false);
                    setEditorModal({ kind: 'category' });
                  }}
                >
                  <Layers size={14} />
                  新增標準零組件品類
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCreateMenuOpen(false);
                    setEditorModal({ kind: 'company' });
                  }}
                >
                  <Building2 size={14} />
                  新增公司
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCreateMenuOpen(false);
                    setEditorModal({ kind: 'product_line' });
                  }}
                >
                  <Sparkles size={14} />
                  新增公司產品線
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCreateMenuOpen(false);
                    setEditorModal({ kind: 'product_gen' });
                  }}
                >
                  <GitBranch size={14} />
                  新增產品世代
                </button>
                <div className="scg-dropdown-divider" />
                <button
                  type="button"
                  onClick={() => {
                    setCreateMenuOpen(false);
                    setEditorModal({ kind: 'supply_edge' });
                  }}
                >
                  <Link2 size={14} />
                  新增供給連線（世代→世代）
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            id="btn-csv-sheets"
            className="scg-btn scg-btn-secondary scg-btn-sm"
            title="CSV / Google Sheets 匯入匯出"
            onClick={() => setCsvModalOpen(true)}
          >
            <FileSpreadsheet size={14} />
            Sheets / CSV
          </button>

          <button
            type="button"
            id="btn-schema-modal"
            className="scg-btn-icon"
            title="檢視 SQLite 資料庫 Schema 設計規格"
            onClick={() => setSchemaModalOpen(true)}
          >
            <Database size={16} />
          </button>

          {!inspectorOpen && (
            <button
              type="button"
              className="scg-btn-icon"
              title="展開右側檢視面板"
              onClick={() => setInspectorOpen(true)}
            >
              <PanelRightOpen size={16} />
            </button>
          )}
        </div>
      </header>

      {/* Main Workspace */}
      <main className="scg-workspace">
        <div className="scg-canvas-pane">
          {/* Active Mode Contextual Floating Bar */}
          {(tierResult || disruptionResult) && (
            <div className={`scg-mode-banner ${disruptionResult ? 'is-danger' : 'is-tier'}`}>
              {tierResult && (
                <>
                  <Crosshair size={15} />
                  <span>
                    <strong>動態分級焦點：{tierTargetLabel}</strong>
                    {' — '}
                    {Object.entries(tierResult.upstreamCounts)
                      .sort(([a], [b]) => Number(a) - Number(b))
                      .map(([t, cnt]) => `上游 Tier ${t} (${cnt})`)
                      .join(' · ') || '無上游'}
                    {Object.keys(tierResult.downstreamCounts).length > 0 &&
                      ` · 下游 (${Object.values(tierResult.downstreamCounts).reduce((a, b) => a + b, 0)})`}
                  </span>
                  <button type="button" className="scg-banner-clear" onClick={() => setTierResult(null)}>
                    清除聚焦
                  </button>
                </>
              )}
              {disruptionResult && (
                <>
                  <Flame size={15} />
                  <span>
                    <strong>斷鏈模擬進行中：</strong>
                    {disruptionResult.summary.criticalCount} 致命停擺 ·{' '}
                    {disruptionResult.summary.highCount} 重大瓶頸 ·{' '}
                    {disruptionResult.summary.cascadingCount} 下游連帶
                    {disruptionResult.summary.affectedIndustries.length > 0 &&
                      `（波及：${disruptionResult.summary.affectedIndustries.join('、')}）`}
                  </span>
                  <button type="button" className="scg-banner-clear" onClick={handleClearSimulation}>
                    結束模擬
                  </button>
                </>
              )}
            </div>
          )}

          {/* Top-right subtle Canvas Utilities */}
          <div className="scg-canvas-tools">
            <label className="scg-toggle-pill" title="顯示已遭取代或自然結束的歷史供給線">
              <input
                type="checkbox"
                checked={showHistoricalEdges}
                onChange={(e) => setShowHistoricalEdges(e.target.checked)}
              />
              顯示歷史停供線
            </label>
            <button
              type="button"
              className="scg-tool-pill-btn"
              title="適配視窗縮放"
              onClick={() => fitView({ padding: 0.1, duration: 300 })}
            >
              <Maximize2 size={13} />
              全景適配
            </button>
            <button
              type="button"
              className="scg-tool-pill-btn"
              title="重設預設跨產業範例資料"
              onClick={handleResetSeed}
            >
              <RotateCcw size={13} />
              重設範例
            </button>
          </div>

          {loading ? (
            <div className="scg-loading-state">正在載入 SQLite 跨產業供應鏈圖譜...</div>
          ) : (
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={customNodeTypes}
              onNodeClick={handleNodeClick}
              onEdgeClick={handleEdgeClick}
              onConnect={handleConnect}
              onPaneClick={() => setSelection(null)}
              minZoom={0.2}
              maxZoom={1.8}
              fitView
              fitViewOptions={{ padding: 0.12 }}
              proOptions={{ hideAttribution: true }}
            >
              <Controls position="bottom-left" showInteractive={false} />
              <MiniMap
                position="bottom-right"
                pannable
                zoomable
                nodeColor={(n) => {
                  if (n.type === 'industryNode') return '#CBD5E1';
                  if (n.type === 'companyNode') return '#475569';
                  return '#1D4ED8';
                }}
                maskColor="rgba(241, 245, 249, 0.72)"
              />
            </ReactFlow>
          )}

          {/* Compact Bottom Legend */}
          <div className="scg-legend-bar" aria-label="圖例說明">
            <span className="scg-legend-item">
              <i className="scg-line-sample line-sole" /> 獨供（高瓶頸）
            </span>
            <span className="scg-legend-item">
              <i className="scg-line-sample line-primary" /> 一供主力
            </span>
            <span className="scg-legend-item">
              <i className="scg-line-sample line-backup" /> 二供／備援／認證中
            </span>
            <span className="scg-legend-item">
              <i className="scg-line-sample line-disrupted" /> 斷鏈／停供
            </span>
            <span className="scg-legend-item">
              <i className="scg-line-sample line-cascade" /> 下游連帶波及
            </span>
          </div>
        </div>

        {/* Right Inspector & Disruption Simulator */}
        {inspectorOpen && (
          <InspectorPanel
            dataset={dataset}
            selection={selection}
            activeTab={inspectorTab}
            onTabChange={setInspectorTab}
            onSelect={(target) => {
              setSelection(target);
              setInspectorTab('detail');
              if (target?.type === 'generation') {
                const g = dataset.product_generations.find((x) => x.id === target.id);
                const pl = g ? dataset.product_lines.find((l) => l.id === g.product_line_id) : undefined;
                if (pl) ensureCompanyExpanded([pl.company_id]);
              }
            }}
            tierResult={tierResult}
            onRunTier={handleRunTier}
            onClearTier={() => setTierResult(null)}
            genDiff={genDiff}
            onRunGenDiff={handleRunGenDiff}
            onClearGenDiff={() => setGenDiff(null)}
            simCompanyIds={simCompanyIds}
            simGenIds={simGenIds}
            includeRealDisruptions={includeRealDisruptions}
            disruptionResult={disruptionResult}
            onToggleSimCompany={handleToggleSimCompany}
            onToggleSimGen={handleToggleSimGen}
            onToggleIncludeReal={setIncludeRealDisruptions}
            onApplySimPreset={handleApplySimPreset}
            onClearSimulation={handleClearSimulation}
            onQuickHealthUpdate={handleQuickHealthUpdate}
            onEditIndustry={(ind) => setEditorModal({ kind: 'industry', initial: ind, isEdit: true })}
            onDeleteIndustry={handleDeleteIndustry}
            onEditCompany={(comp) => setEditorModal({ kind: 'company', initial: comp, isEdit: true })}
            onDeleteCompany={handleDeleteCompany}
            onCreateCompanyInIndustry={(indId) =>
              setEditorModal({ kind: 'company', initial: { primary_industry_id: indId } })
            }
            onCreateProductLine={(companyId) =>
              setEditorModal({ kind: 'product_line', initial: { company_id: companyId } })
            }
            onEditProductLine={(line) =>
              setEditorModal({ kind: 'product_line', initial: line, isEdit: true })
            }
            onDeleteProductLine={handleDeleteProductLine}
            onCreateProductGen={(lineId) =>
              setEditorModal({ kind: 'product_gen', initial: { product_line_id: lineId } })
            }
            onEditProductGen={(gen) =>
              setEditorModal({ kind: 'product_gen', initial: gen, isEdit: true })
            }
            onDeleteProductGen={handleDeleteProductGen}
            onCreateSupplyEdge={(preset) => setEditorModal({ kind: 'supply_edge', initial: preset })}
            onEditSupplyEdge={(edge) =>
              setEditorModal({ kind: 'supply_edge', initial: edge, isEdit: true })
            }
            onDeleteSupplyEdge={handleDeleteSupplyEdge}
            onClosePanel={() => setInspectorOpen(false)}
          />
        )}
      </main>

      {/* Modals */}
      <EditorModals
        modal={editorModal}
        dataset={dataset}
        onClose={() => setEditorModal(null)}
        onSaveIndustry={handleSaveIndustry}
        onSaveCategory={handleSaveCategory}
        onSaveCompany={handleSaveCompany}
        onSaveProductLine={handleSaveProductLine}
        onSaveProductGen={handleSaveProductGen}
        onSaveSupplyEdge={handleSaveSupplyEdge}
      />
      <CsvSheetsModal open={csvModalOpen} onClose={() => setCsvModalOpen(false)} onImported={loadGraph} />
      <SchemaModal open={schemaModalOpen} onClose={() => setSchemaModalOpen(false)} />

      {toast && (
        <div className={`scg-toast toast-${toast.kind}`} role="status">
          {toast.text}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <SupplyChainWorkbench />
    </ReactFlowProvider>
  );
}
