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
import type { User } from 'firebase/auth';
import {
  Bookmark,
  Building2,
  Crosshair,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Flame,
  FolderTree,
  GitBranch,
  Layers,
  Link2,
  LogIn,
  LogOut,
  Maximize2,
  PanelRightOpen,
  RotateCcw,
  Search,
  Sparkles,
  Upload,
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
  SavedAnalysis,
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
  auth,
  deleteAnalysisBookmark,
  getStandaloneBrowserUrl,
  saveAnalysisBookmark,
  signInWithGoogle,
  signOutUser,
  subscribeAuthState,
  subscribeSavedAnalyses,
  subscribeUserWorkspace,
} from './lib/firebase';
import {
  applyGraphFocusAndEdgeUX,
  buildNestedGraphElements,
  type AggregatedEdgeData,
  type AppGraphEdge,
  type AppGraphNode,
  type EdgeDisplayMode,
} from './utils/layoutEngine';

const EMPTY_DATASET: FullGraphDataset = {
  industries: [],
  component_categories: [],
  companies: [],
  product_lines: [],
  product_generations: [],
  supply_edges: [],
};

function selectionKey(target: SelectionTarget): string {
  if (!target) return 'root';
  if (target.type === 'edge') return `edge:${target.edgeId}`;
  return `${target.type}:${target.id}`;
}

function useIsCompactViewport(): boolean {
  const [compact, setCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 900 : false,
  );
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 899px)');
    const onChange = () => setCompact(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return compact;
}

function SupplyChainWorkbench() {
  const { fitView } = useReactFlow();
  const isCompact = useIsCompactViewport();

  const [dataset, setDataset] = useState<FullGraphDataset>(EMPTY_DATASET);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Firebase Auth & cross-device sync state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authBanner, setAuthBanner] = useState<{ message: string; standaloneUrl?: string } | null>(null);
  const [savedAnalyses, setSavedAnalyses] = useState<SavedAnalysis[]>([]);

  // Canvas expand/collapse state
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const initializedRef = useRef(false);

  // Filters & Edge UX
  const [searchQuery, setSearchQuery] = useState('');
  const [filterIndustryId, setFilterIndustryId] = useState('');
  const [showHistoricalEdges, setShowHistoricalEdges] = useState(false);
  const [edgeDisplayMode, setEdgeDisplayMode] = useState<EdgeDisplayMode>('smart');
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [hoveredEdgeId, setHoveredEdgeId] = useState<string | null>(null);
  const hoverClearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Selection, page-by-page history & Inspector (mobile defaults closed so the full canvas is visible immediately)
  const [selection, setSelection] = useState<SelectionTarget>(null);
  const [selectionHistory, setSelectionHistory] = useState<SelectionTarget[]>([]);
  const [inspectorOpen, setInspectorOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 900 : true,
  );
  const [inspectorTab, setInspectorTab] = useState<'detail' | 'simulator'>('detail');

  // Analysis states: Dynamic Tier, Generation Diff, Disruption Simulator
  const [tierResult, setTierResult] = useState<TierResult | null>(null);
  const [genDiff, setGenDiff] = useState<GenerationDiffResult | null>(null);
  const [simCompanyIds, setSimCompanyIds] = useState<string[]>([]);
  const [simGenIds, setSimGenIds] = useState<string[]>([]);
  const [includeRealDisruptions, setIncludeRealDisruptions] = useState(true);
  const [disruptionResult, setDisruptionResult] = useState<DisruptionSimulationResult | null>(null);

  // Modals & Single Top-Bar Menu Popover
  const [editorModal, setEditorModal] = useState<EditorModalState>(null);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const toolsMenuRef = useRef<HTMLDivElement | null>(null);
  const [csvModalState, setCsvModalState] = useState<{ open: boolean; mode: 'export' | 'import' }>({
    open: false,
    mode: 'export',
  });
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
        const initialExpanded =
          ds.companies.length > 40
            ? new Set<string>()
            : new Set<string>(ds.industries.map((i) => `ind:${i.id}`));
        setExpandedIds(initialExpanded);
        initializedRef.current = true;
        setTimeout(() => fitView({ padding: 0.12, duration: 350 }), 120);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : '無法讀取供應鏈資料', 'err');
    } finally {
      setLoading(false);
    }
  }, [fitView, showToast]);

  // Auth lifecycle: attach real-time Firestore workspace + saved bookmarks ONLY when signed in
  useEffect(() => {
    let unsubWorkspace: (() => void) | null = null;
    let unsubBookmarks: (() => void) | null = null;
    let authSeq = 0;

    const unsubAuth = subscribeAuthState((user) => {
      authSeq += 1;
      const mySeq = authSeq;
      unsubWorkspace?.();
      unsubWorkspace = null;
      unsubBookmarks?.();
      unsubBookmarks = null;

      setCurrentUser(user);
      if (user) {
        setAuthBanner(null);
        // Load/initialize user's cloud workspace via authenticated API first, then subscribe live
        void loadGraph().then(() => {
          if (mySeq !== authSeq) return;
          unsubWorkspace = subscribeUserWorkspace(
            user.uid,
            (liveDs) => setDataset(liveDs),
            () => {
              // Permission or offline errors are surfaced cleanly via structured logging in firebase.ts
            },
          );
        });
        unsubBookmarks = subscribeSavedAnalyses(
          user.uid,
          (items) => setSavedAnalyses(items),
          () => {
            // Structured error already logged by handleFirestoreError
          },
        );
      } else {
        setSavedAnalyses([]);
        void loadGraph();
      }
    });

    return () => {
      authSeq += 1;
      unsubAuth();
      unsubWorkspace?.();
      unsubBookmarks?.();
    };
  }, [loadGraph]);

  // Deferred Google Sign-In helper for mutations and bookmarks
  const ensureSignedIn = useCallback(async (): Promise<User | null> => {
    if (auth.currentUser) return auth.currentUser;
    const outcome = await signInWithGoogle();
    if (outcome.user) {
      setAuthBanner(null);
      showToast(`已登入 ${outcome.user.displayName || outcome.user.email}，變更將自動跨裝置同步`);
      return outcome.user;
    }
    if (outcome.needsExternalBrowser) {
      setAuthBanner({
        message:
          outcome.errorMessage ||
          '請在獨立瀏覽器視窗開啟本頁以完成 Google 登入。',
        standaloneUrl: outcome.standaloneUrl || getStandaloneBrowserUrl(),
      });
    } else if (outcome.errorMessage) {
      showToast(outcome.errorMessage, 'err');
    }
    return null;
  }, [showToast]);

  const handleSignInClick = useCallback(async () => {
    await ensureSignedIn();
  }, [ensureSignedIn]);

  const handleSignOutClick = useCallback(async () => {
    await signOutUser();
    showToast('已登出帳號，目前顯示預設研究圖譜');
  }, [showToast]);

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

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value);
      const q = value.trim().toLowerCase();
      if (q.length >= 2) {
        const indById = new Map(dataset.industries.map((i) => [i.id, i]));
        const matches = dataset.companies.filter(
          (c) => c.name.toLowerCase().includes(q) || c.ticker.toLowerCase().includes(q),
        );
        if (matches.length > 0 && matches.length <= 12) {
          setExpandedIds((prev) => {
            const next = new Set(prev);
            for (const c of matches) {
              const ind = indById.get(c.primary_industry_id);
              if (ind?.parent_industry_id) next.add(`ind:${ind.parent_industry_id}`);
              next.add(`ind:${c.primary_industry_id}`);
            }
            return next;
          });
        }
      }
    },
    [dataset],
  );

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
        setSimCompanyIds([]);
        setSimGenIds([]);
        setDisruptionResult(null);
        if (targetType === 'generation') {
          ensureCompanyExpanded(Object.keys(res.companyTiers).slice(0, 14));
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

  // --- Cross-Device Saved Analysis Bookmarks (Direct Firestore Web SDK) ---

  const handleSaveBookmark = useCallback(
    async (kind: 'disruption' | 'tier') => {
      const user = await ensureSignedIn();
      if (!user) return;
      try {
        let defaultTitle = '自訂分析書籤';
        let targetType: '' | 'company' | 'generation' = '';
        let targetId = '';
        if (kind === 'tier' && tierResult) {
          targetType = tierResult.targetType;
          targetId = tierResult.targetId;
          const coName =
            tierResult.targetType === 'company'
              ? dataset.companies.find((c) => c.id === tierResult.targetId)?.name
              : dataset.product_generations.find((g) => g.id === tierResult.targetId)?.generation_name;
          defaultTitle = `動態 Tier｜${coName ?? tierResult.targetId}`;
        } else {
          const names = simCompanyIds
            .map((cid) => dataset.companies.find((c) => c.id === cid)?.name ?? cid)
            .slice(0, 3);
          const gNames = simGenIds
            .map((gid) => dataset.product_generations.find((g) => g.id === gid)?.generation_name ?? gid)
            .slice(0, 2);
          defaultTitle = `斷鏈模擬｜${[...names, ...gNames].join(' + ') || '自訂劇本'}`;
        }
        const title = window.prompt('請輸入要跨裝置保存的分析書籤名稱：', defaultTitle);
        if (!title || !title.trim()) return;
        await saveAnalysisBookmark(user.uid, {
          title: title.trim(),
          kind,
          targetType,
          targetId,
          companyIds: kind === 'disruption' ? simCompanyIds : [],
          genIds: kind === 'disruption' ? simGenIds : [],
          filterIndustryId,
          notes: '',
        });
        showToast(`已跨裝置儲存書籤「${title.trim()}」`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : '儲存書籤失敗', 'err');
      }
    },
    [ensureSignedIn, tierResult, dataset, simCompanyIds, simGenIds, filterIndustryId, showToast],
  );

  const handleApplyBookmark = useCallback(
    (bm: SavedAnalysis) => {
      if (bm.filterIndustryId) {
        handleFilterIndustryChange(bm.filterIndustryId);
      }
      if (bm.kind === 'tier' && bm.targetId && (bm.targetType === 'company' || bm.targetType === 'generation')) {
        setSelection({ type: bm.targetType, id: bm.targetId });
        setInspectorTab('detail');
        handleRunTier(bm.targetType, bm.targetId);
      } else {
        handleApplySimPreset(bm.companyIds, bm.genIds);
      }
      if (isCompact) setInspectorOpen(false);
    },
    [handleFilterIndustryChange, handleRunTier, handleApplySimPreset, isCompact],
  );

  const handleDeleteBookmark = useCallback(
    async (id: string) => {
      const user = await ensureSignedIn();
      if (!user) return;
      try {
        await deleteAnalysisBookmark(id);
        showToast('已刪除分析書籤');
      } catch (err) {
        showToast(err instanceof Error ? err.message : '刪除書籤失敗', 'err');
      }
    },
    [ensureSignedIn, showToast],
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

  const baseLayout = useMemo(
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
      highlightSubstituteGenIds,
      handleToggleExpand,
      handleQuickSimulateCompany,
      handleQuickTierCompany,
    ],
  );

  const { nodes, edges, selectedFocusSummary } = useMemo(
    () =>
      applyGraphFocusAndEdgeUX(baseLayout, {
        expandedCount: expandedIds.size,
        edgeDisplayMode,
        selectedNodeId,
        selectedEdgeId,
        hoveredNodeId,
        hoveredEdgeId,
        hasTierMode: tierResult !== null,
        hasDisruptionMode: disruptionResult !== null,
      }),
    [
      baseLayout,
      expandedIds.size,
      edgeDisplayMode,
      selectedNodeId,
      selectedEdgeId,
      hoveredNodeId,
      hoveredEdgeId,
      tierResult,
      disruptionResult,
    ],
  );

  const cancelPendingHoverClear = useCallback(() => {
    if (hoverClearTimerRef.current) {
      clearTimeout(hoverClearTimerRef.current);
      hoverClearTimerRef.current = null;
    }
  }, []);

  const scheduleHoverClear = useCallback(() => {
    cancelPendingHoverClear();
    hoverClearTimerRef.current = setTimeout(() => {
      setHoveredNodeId(null);
      setHoveredEdgeId(null);
      hoverClearTimerRef.current = null;
    }, 120);
  }, [cancelPendingHoverClear]);

  useEffect(() => {
    return () => {
      if (hoverClearTimerRef.current) clearTimeout(hoverClearTimerRef.current);
    };
  }, []);

  const navigateToSelection = useCallback(
    (next: SelectionTarget, opts?: { resetHistory?: boolean }) => {
      if (next === null) {
        setSelection(null);
        setSelectionHistory([]);
        return;
      }
      setSelection((prev) => {
        if (selectionKey(prev) === selectionKey(next)) return prev;
        if (opts?.resetHistory) {
          setSelectionHistory([]);
        } else if (prev !== null) {
          setSelectionHistory((hist) => [...hist.slice(-39), prev]);
        }
        return next;
      });
      if (next.type === 'generation') {
        const g = dataset.product_generations.find((x) => x.id === next.id);
        const pl = g ? dataset.product_lines.find((l) => l.id === g.product_line_id) : undefined;
        if (pl) ensureCompanyExpanded([pl.company_id]);
      }
    },
    [dataset, ensureCompanyExpanded],
  );

  // Resolve the exact page to go back to (prefers browsing history, falls back to natural hierarchy)
  const backTarget = useMemo<SelectionTarget>(() => {
    if (!selection) return null;
    if (selectionHistory.length > 0) {
      return selectionHistory[selectionHistory.length - 1];
    }
    if (selection.type === 'generation') {
      const g = dataset.product_generations.find((x) => x.id === selection.id);
      const pl = g ? dataset.product_lines.find((l) => l.id === g.product_line_id) : undefined;
      if (pl) return { type: 'company', id: pl.company_id };
    } else if (selection.type === 'company') {
      const co = dataset.companies.find((c) => c.id === selection.id);
      if (co) return { type: 'industry', id: co.primary_industry_id };
    } else if (selection.type === 'industry') {
      const ind = dataset.industries.find((i) => i.id === selection.id);
      if (ind?.parent_industry_id) return { type: 'industry', id: ind.parent_industry_id };
    }
    return null;
  }, [selection, selectionHistory, dataset]);

  const backLabel = useMemo<string | null>(() => {
    if (!selection) return null;
    if (!backTarget) return '總覽';
    if (backTarget.type === 'industry') {
      return dataset.industries.find((i) => i.id === backTarget.id)?.name ?? '產業';
    }
    if (backTarget.type === 'company') {
      return dataset.companies.find((c) => c.id === backTarget.id)?.name ?? '公司';
    }
    if (backTarget.type === 'generation') {
      return dataset.product_generations.find((g) => g.id === backTarget.id)?.generation_name ?? '產品世代';
    }
    return '供給連線';
  }, [selection, backTarget, dataset]);

  const handleNavigateBack = useCallback(() => {
    setInspectorTab('detail');
    if (selectionHistory.length > 0) {
      const prev = selectionHistory[selectionHistory.length - 1];
      setSelectionHistory((hist) => hist.slice(0, -1));
      setSelection(prev);
      if (prev?.type === 'generation') {
        const g = dataset.product_generations.find((x) => x.id === prev.id);
        const pl = g ? dataset.product_lines.find((l) => l.id === g.product_line_id) : undefined;
        if (pl) ensureCompanyExpanded([pl.company_id]);
      }
      return;
    }
    setSelection(backTarget);
  }, [selectionHistory, backTarget, dataset, ensureCompanyExpanded]);

  // Close top-bar tools popover when tapping or clicking outside
  useEffect(() => {
    if (!toolsMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (toolsMenuRef.current && !toolsMenuRef.current.contains(e.target as Node)) {
        setToolsMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [toolsMenuOpen]);

  // Press Escape to close menu or clear active selection/edge focus when no modal is open
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (toolsMenuOpen) {
        setToolsMenuOpen(false);
        return;
      }
      if (!editorModal && !csvModalState.open && !schemaModalOpen) {
        navigateToSelection(null);
        setHoveredNodeId(null);
        setHoveredEdgeId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toolsMenuOpen, editorModal, csvModalState.open, schemaModalOpen, navigateToSelection]);

  const handleNodeMouseEnter: NodeMouseHandler<AppGraphNode> = useCallback(
    (_e, node) => {
      // Avoid flashing all cross-industry edges while sweeping mouse across expanded industry container gaps
      if (node.data.kind === 'industry' && node.data.isExpanded) return;
      cancelPendingHoverClear();
      setHoveredEdgeId(null);
      setHoveredNodeId(node.id);
    },
    [cancelPendingHoverClear],
  );

  const handleNodeMouseLeave: NodeMouseHandler<AppGraphNode> = useCallback(
    (_e, node) => {
      if (node.data.kind === 'industry' && node.data.isExpanded) return;
      scheduleHoverClear();
    },
    [scheduleHoverClear],
  );

  const handleEdgeMouseEnter: EdgeMouseHandler<AppGraphEdge> = useCallback(
    (_e, edge) => {
      cancelPendingHoverClear();
      setHoveredNodeId(null);
      setHoveredEdgeId(edge.id);
    },
    [cancelPendingHoverClear],
  );

  const handleEdgeMouseLeave: EdgeMouseHandler<AppGraphEdge> = useCallback(() => {
    scheduleHoverClear();
  }, [scheduleHoverClear]);

  const handleNodeClick: NodeMouseHandler<AppGraphNode> = useCallback(
    (_e, node) => {
      const alreadySelected = selectedNodeId === node.id;
      setInspectorTab('detail');
      if (node.id.startsWith('ind:')) {
        navigateToSelection({ type: 'industry', id: node.id.slice(4) });
      } else if (node.id.startsWith('co:')) {
        navigateToSelection({ type: 'company', id: node.id.slice(3) });
      } else if (node.id.startsWith('gen:')) {
        navigateToSelection({ type: 'generation', id: node.id.slice(4) });
      }
      // On desktop, open side inspector immediately; on mobile, 1st tap traces connections cleanly & 2nd tap opens drawer
      if (!isCompact || alreadySelected) {
        setInspectorOpen(true);
      }
    },
    [isCompact, selectedNodeId, navigateToSelection],
  );

  const handleEdgeClick: EdgeMouseHandler<AppGraphEdge> = useCallback(
    (_e, edge) => {
      const alreadySelected = selectedEdgeId === edge.id;
      const d = edge.data as AggregatedEdgeData | undefined;
      setInspectorTab('detail');
      navigateToSelection({
        type: 'edge',
        edgeId: edge.id,
        underlyingEdgeIds: d?.underlyingEdgeIds ?? [edge.id],
      });
      if (!isCompact || alreadySelected) {
        setInspectorOpen(true);
      }
    },
    [isCompact, selectedEdgeId, navigateToSelection],
  );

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

  // --- CRUD Handlers (Deferred Google Sign-In on Save) ---

  const handleSaveIndustry = async (data: Partial<Industry>, editId?: string) => {
    const user = await ensureSignedIn();
    if (!user) return;
    if (editId) {
      await api.updateIndustry(editId, data);
      showToast('已更新產業分類並同步至雲端');
    } else {
      const created = await api.createIndustry(data);
      setExpandedIds((prev) => new Set([...prev, `ind:${created.id}`]));
      showToast(`已新增產業「${created.name}」並同步至雲端`);
    }
    await loadGraph();
  };

  const handleDeleteIndustry = async (ind: Industry) => {
    if (!window.confirm(`確定要刪除產業「${ind.name}」嗎？`)) return;
    const user = await ensureSignedIn();
    if (!user) return;
    try {
      await api.deleteIndustry(ind.id);
      navigateToSelection(null);
      showToast(`已刪除產業「${ind.name}」`);
      await loadGraph();
    } catch (err) {
      showToast(err instanceof Error ? err.message : '刪除失敗', 'err');
    }
  };

  const handleSaveCategory = async (data: Partial<ComponentCategory>, editId?: string) => {
    const user = await ensureSignedIn();
    if (!user) return;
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
    const user = await ensureSignedIn();
    if (!user) return;
    if (editId) {
      await api.updateCompany(editId, data);
      showToast('已更新公司資料並跨裝置同步');
    } else {
      const created = await api.createCompany(data);
      navigateToSelection({ type: 'company', id: created.id });
      showToast(`已新增公司「${created.name}」並跨裝置同步`);
    }
    await loadGraph();
  };

  const handleDeleteCompany = async (comp: Company) => {
    if (!window.confirm(`確定刪除公司「${comp.name}」及其所有產品世代與供給連線嗎？`)) return;
    const user = await ensureSignedIn();
    if (!user) return;
    await api.deleteCompany(comp.id);
    navigateToSelection(null);
    showToast(`已刪除公司「${comp.name}」`);
    await loadGraph();
  };

  const handleQuickHealthUpdate = async (comp: Company, status: CompanyHealthStatus) => {
    const user = await ensureSignedIn();
    if (!user) return;
    await api.updateCompany(comp.id, {
      ...comp,
      health_status: status,
      status_updated_at: new Date().toISOString().slice(0, 10),
    });
    showToast(`已更新「${comp.name}」營運狀態並同步`);
    await loadGraph();
  };

  const handleSaveProductLine = async (data: Partial<ProductLine>, editId?: string) => {
    const user = await ensureSignedIn();
    if (!user) return;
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
    const user = await ensureSignedIn();
    if (!user) return;
    await api.deleteProductLine(line.id);
    showToast(`已刪除產品線「${line.name}」`);
    await loadGraph();
  };

  const handleSaveProductGen = async (data: Partial<ProductGeneration>, editId?: string) => {
    const user = await ensureSignedIn();
    if (!user) return;
    if (editId) {
      await api.updateProductGen(editId, data);
      showToast('已更新產品世代');
    } else {
      const created = await api.createProductGen(data);
      navigateToSelection({ type: 'generation', id: created.id });
      const pl = dataset.product_lines.find((l) => l.id === created.product_line_id);
      if (pl) ensureCompanyExpanded([pl.company_id]);
      showToast(`已新增產品世代「${created.generation_name}」`);
    }
    await loadGraph();
  };

  const handleDeleteProductGen = async (gen: ProductGeneration) => {
    if (!window.confirm(`確定刪除產品世代「${gen.generation_name}」及其所有供給連線？`)) return;
    const user = await ensureSignedIn();
    if (!user) return;
    await api.deleteProductGen(gen.id);
    navigateToSelection(null);
    showToast(`已刪除世代「${gen.generation_name}」`);
    await loadGraph();
  };

  const handleSaveSupplyEdge = async (data: Partial<SupplyEdge>, editId?: string) => {
    const user = await ensureSignedIn();
    if (!user) return;
    if (editId) {
      await api.updateSupplyEdge(editId, data);
      showToast('已更新供給連線');
    } else {
      const created = await api.createSupplyEdge(data);
      navigateToSelection({ type: 'edge', edgeId: created.id, underlyingEdgeIds: [created.id] });
      showToast('已建立產品世代供給關係');
    }
    await loadGraph();
  };

  const handleDeleteSupplyEdge = async (edge: SupplyEdge) => {
    if (!window.confirm('確定刪除此條供給連線嗎？')) return;
    const user = await ensureSignedIn();
    if (!user) return;
    await api.deleteSupplyEdge(edge.id);
    navigateToSelection(null);
    showToast('已刪除供給連線');
    await loadGraph();
  };

  const handleResetSeed = async () => {
    if (!window.confirm('將您的工作區重設回預設的 13 大產業完整範例資料（含台美股供應鏈）嗎？')) {
      return;
    }
    const user = await ensureSignedIn();
    if (!user) return;
    const res = await api.resetSeed();
    setDataset(res.dataset);
    setTierResult(null);
    handleClearSimulation();
    navigateToSelection(null);
    setFilterIndustryId('');
    setExpandedIds(new Set());
    showToast('已重設為預設 13 大產業圖譜');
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
      {/* Minimal Top Bar: Brand + Search + Industry Select + Single Sheets/Tools Icon */}
      <header className="scg-topbar">
        <div className="scg-brand">
          <div className="scg-brand-mark" aria-hidden="true">
            <GitBranch size={17} />
          </div>
          <h1 className="scg-app-title">Supply Chain Graph</h1>
        </div>

        {/* Search & Industry Dropdown */}
        <div className="scg-toolbar-center">
          <div className="scg-search-box">
            <Search size={14} className="scg-search-icon" />
            <input
              id="scg-global-search"
              type="text"
              className="scg-search-input"
              placeholder="搜尋公司、股號、規格 (M8, CoWoS)..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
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
              全部產業 ({topIndustries.length} 大類)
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
        </div>

        {/* Single Icon Trigger for Sheets Features & Workbench Tools */}
        <div className="scg-toolbar-right" ref={toolsMenuRef}>
          <div className="scg-dropdown-wrap">
            <button
              type="button"
              id="btn-tools-menu"
              className={`scg-btn-icon scg-topbar-menu-btn ${toolsMenuOpen ? 'is-open' : ''}`}
              aria-label="Sheets 與工具選單"
              aria-expanded={toolsMenuOpen}
              title="Google Sheets 匯入匯出與功能選單"
              onClick={() => setToolsMenuOpen((o) => !o)}
            >
              <FileSpreadsheet size={16} />
              {(currentUser || simCompanyIds.length + simGenIds.length > 0) && (
                <span
                  className={`scg-menu-badge-dot ${
                    simCompanyIds.length + simGenIds.length > 0 ? 'is-danger' : 'is-synced'
                  }`}
                />
              )}
            </button>

            {toolsMenuOpen && (
              <div className="scg-hub-menu" role="menu">
                {/* Section 1: Google Sheets / CSV Features */}
                <div className="scg-hub-section">
                  <div className="scg-hub-section-title">Google Sheets / CSV 功能</div>
                  <button
                    type="button"
                    id="btn-sheets-export"
                    className="scg-hub-item scg-hub-item-primary"
                    onClick={() => {
                      setToolsMenuOpen(false);
                      setCsvModalState({ open: true, mode: 'export' });
                    }}
                  >
                    <Download size={14} />
                    <span>匯出至 Google Sheets / CSV</span>
                  </button>
                  <button
                    type="button"
                    id="btn-sheets-import"
                    className="scg-hub-item"
                    onClick={() => {
                      setToolsMenuOpen(false);
                      setCsvModalState({ open: true, mode: 'import' });
                    }}
                  >
                    <Upload size={14} />
                    <span>從 Google Sheets / CSV 匯入</span>
                  </button>
                  <button
                    type="button"
                    id="btn-schema-modal"
                    className="scg-hub-item"
                    onClick={() => {
                      setToolsMenuOpen(false);
                      setSchemaModalOpen(true);
                    }}
                  >
                    <Database size={14} />
                    <span>檢視資料表結構（6 張核心表）</span>
                  </button>
                </div>

                {/* Section 2: Canvas Expansion Presets */}
                <div className="scg-hub-section">
                  <div className="scg-hub-section-title">畫布展開層級</div>
                  <div className="scg-hub-depth-row">
                    <button
                      type="button"
                      id="btn-depth-industries"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        setDepthPreset('industries');
                      }}
                    >
                      大產業總覽
                    </button>
                    <button
                      type="button"
                      id="btn-depth-companies"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        setDepthPreset('companies');
                      }}
                    >
                      展開至公司
                    </button>
                    <button
                      type="button"
                      id="btn-depth-generations"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        setDepthPreset('generations');
                      }}
                    >
                      展開至世代
                    </button>
                  </div>
                </div>

                {/* Section 3: Analysis, Inspector & Create Entities */}
                <div className="scg-hub-section">
                  <div className="scg-hub-section-title">分析與編輯工具</div>
                  <button
                    type="button"
                    id="btn-open-simulator"
                    className="scg-hub-item"
                    onClick={() => {
                      setToolsMenuOpen(false);
                      setInspectorOpen(true);
                      setInspectorTab('simulator');
                    }}
                  >
                    <Flame size={14} className="scg-danger-icon" />
                    <span>斷鏈風險模擬</span>
                    {simCompanyIds.length + simGenIds.length > 0 && (
                      <span className="scg-hub-pill-danger">
                        {simCompanyIds.length + simGenIds.length}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    className="scg-hub-item"
                    onClick={() => {
                      setToolsMenuOpen(false);
                      setInspectorOpen((o) => !o);
                    }}
                  >
                    <PanelRightOpen size={14} />
                    <span>{inspectorOpen ? '收合詳情側邊欄' : '開啟詳情與研究面板'}</span>
                  </button>

                  <div className="scg-hub-add-grid">
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        setEditorModal({ kind: 'industry' });
                      }}
                    >
                      <FolderTree size={13} />
                      新增產業
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        setEditorModal({ kind: 'company' });
                      }}
                    >
                      <Building2 size={13} />
                      新增公司
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        setEditorModal({ kind: 'product_line' });
                      }}
                    >
                      <Sparkles size={13} />
                      新增產品線
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        setEditorModal({ kind: 'product_gen' });
                      }}
                    >
                      <GitBranch size={13} />
                      新增世代
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        setEditorModal({ kind: 'supply_edge' });
                      }}
                    >
                      <Link2 size={13} />
                      新增連線
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        setEditorModal({ kind: 'category' });
                      }}
                    >
                      <Layers size={13} />
                      新增品類
                    </button>
                  </div>
                </div>

                {/* Section 4: Cross-Device Sync Account */}
                <div className="scg-hub-section">
                  {currentUser ? (
                    <div className="scg-hub-user-row">
                      <span className="scg-auth-dot" />
                      <span className="scg-hub-user-name" title={currentUser.email ?? ''}>
                        {currentUser.displayName || currentUser.email || '已登入同步'}
                      </span>
                      <button
                        type="button"
                        className="scg-hub-logout-btn"
                        onClick={() => {
                          setToolsMenuOpen(false);
                          void handleSignOutClick();
                        }}
                      >
                        <LogOut size={12} />
                        登出
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      id="btn-google-signin"
                      className="scg-hub-item"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        void handleSignInClick();
                      }}
                    >
                      <LogIn size={14} />
                      <span>Sign in with Google（跨裝置同步）</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Embedded Preview / Popup-Blocked Auth Fallback Alert */}
      {authBanner && (
        <div className="scg-auth-alert" role="alert">
          <span>{authBanner.message}</span>
          {authBanner.standaloneUrl && (
            <a
              href={authBanner.standaloneUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="scg-auth-alert-link"
            >
              <ExternalLink size={13} />
              Open in Browser to Sign In
            </a>
          )}
          <button type="button" className="scg-clear-x-inline" onClick={() => setAuthBanner(null)}>
            <X size={14} />
          </button>
        </div>
      )}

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
                  <button
                    type="button"
                    className="scg-banner-clear"
                    title="跨裝置儲存此動態 Tier 書籤"
                    onClick={() => handleSaveBookmark('tier')}
                  >
                    <Bookmark size={12} />
                    儲存
                  </button>
                  <button type="button" className="scg-banner-clear" onClick={() => setTierResult(null)}>
                    清除
                  </button>
                </>
              )}
              {disruptionResult && (
                <>
                  <Flame size={15} />
                  <span>
                    <strong>斷鏈模擬進行中：</strong>
                    {disruptionResult.summary.criticalCount} 致命 ·{' '}
                    {disruptionResult.summary.highCount} 重大 ·{' '}
                    {disruptionResult.summary.cascadingCount} 連帶
                    {disruptionResult.summary.affectedIndustries.length > 0 &&
                      `（${disruptionResult.summary.affectedIndustries.slice(0, 4).join('、')}）`}
                  </span>
                  <button type="button" className="scg-banner-clear" onClick={handleClearSimulation}>
                    結束
                  </button>
                </>
              )}
            </div>
          )}

          {/* Active Node/Edge Focus Banner (when neither Tier nor Disruption banner is shown) */}
          {!tierResult && !disruptionResult && selectedFocusSummary && (
            <div className="scg-focus-banner">
              <span className="scg-focus-dot" />
              <span className="scg-focus-text">
                <strong>已聚焦：{selectedFocusSummary.label}</strong>
                {!selectedFocusSummary.isEdge && (
                  <span className="scg-focus-counts">
                    <span className="scg-focus-up">上游 {selectedFocusSummary.upstreamCount}</span>
                    <span className="scg-focus-down">下游 {selectedFocusSummary.downstreamCount}</span>
                  </span>
                )}
              </span>
              {!inspectorOpen && (
                <button
                  type="button"
                  className="scg-focus-action"
                  onClick={() => setInspectorOpen(true)}
                >
                  查看詳情
                </button>
              )}
              <button
                type="button"
                className="scg-banner-clear"
                title="取消聚焦 (Esc)"
                onClick={() => {
                  navigateToSelection(null);
                  setHoveredNodeId(null);
                  setHoveredEdgeId(null);
                }}
              >
                <X size={12} />
                取消
              </button>
            </div>
          )}

          {/* Subtle Unobtrusive Hint when expanded or in Focus-Only mode */}
          {!tierResult &&
            !disruptionResult &&
            !selectedFocusSummary &&
            !hoveredNodeId &&
            !hoveredEdgeId &&
            (edgeDisplayMode === 'focus' || (edgeDisplayMode === 'smart' && expandedIds.size > 0)) && (
              <div className="scg-focus-hint">
                <Sparkles size={12} />
                <span>
                  {edgeDisplayMode === 'focus'
                    ? '僅看聚焦模式：滑過或點擊任一節點，即刻顯現上下游關聯線'
                    : '已淡化背景線並收起標籤：滑過或點擊任一公司即可聚焦上下游'}
                </span>
              </div>
            )}

          {/* Top-right subtle Canvas Utilities */}
          <div className="scg-canvas-tools">
            <div className="scg-edge-mode-group" role="group" aria-label="關聯線顯示模式">
              <button
                type="button"
                id="btn-edge-smart"
                className={`scg-edge-mode-btn ${edgeDisplayMode === 'smart' ? 'is-active' : ''}`}
                onClick={() => setEdgeDisplayMode('smart')}
                title="展開後自動淡化背景連線並隱藏雜亂標籤，滑過或點選任一節點即刻高亮上下游"
              >
                <Sparkles size={12} />
                智慧聚焦
              </button>
              <button
                type="button"
                id="btn-edge-focus"
                className={`scg-edge-mode-btn ${edgeDisplayMode === 'focus' ? 'is-active' : ''}`}
                onClick={() => setEdgeDisplayMode('focus')}
                title="平時隱藏背景連線，僅在滑過或點選節點時顯示該節點上下游（最清爽）"
              >
                <EyeOff size={12} />
                僅看聚焦
              </button>
              <button
                type="button"
                id="btn-edge-all"
                className={`scg-edge-mode-btn ${edgeDisplayMode === 'all' ? 'is-active' : ''}`}
                onClick={() => setEdgeDisplayMode('all')}
                title="顯示所有連線與標籤（連線維持於卡片後方，不遮擋文字）"
              >
                <Eye size={12} />
                全部連線
              </button>
            </div>

            <label className="scg-toggle-pill scg-hide-sm" title="顯示已遭取代或自然結束的歷史供給線">
              <input
                type="checkbox"
                checked={showHistoricalEdges}
                onChange={(e) => setShowHistoricalEdges(e.target.checked)}
              />
              歷史停供線
            </label>
            <button
              type="button"
              className="scg-tool-pill-btn"
              title="適配視窗縮放"
              onClick={() => fitView({ padding: 0.1, duration: 300 })}
            >
              <Maximize2 size={13} />
              <span className="scg-hide-xs">全景適配</span>
            </button>
            <button
              type="button"
              className="scg-tool-pill-btn scg-hide-xs"
              title="重設預設跨產業範例資料"
              onClick={handleResetSeed}
            >
              <RotateCcw size={13} />
              重設
            </button>
          </div>

          {loading ? (
            <div className="scg-loading-state">正在載入跨產業供應鏈圖譜...</div>
          ) : (
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={customNodeTypes}
              zIndexMode="manual"
              nodesDraggable={false}
              edgesReconnectable={false}
              noPanClassName=""
              panOnDrag
              zoomOnPinch
              zoomOnScroll
              zoomOnDoubleClick={false}
              preventScrolling
              paneDragThreshold={5}
              onNodeClick={handleNodeClick}
              onEdgeClick={handleEdgeClick}
              onNodeMouseEnter={handleNodeMouseEnter}
              onNodeMouseLeave={handleNodeMouseLeave}
              onEdgeMouseEnter={handleEdgeMouseEnter}
              onEdgeMouseLeave={handleEdgeMouseLeave}
              onConnect={handleConnect}
              onPaneClick={() => {
                navigateToSelection(null);
                setHoveredNodeId(null);
                setHoveredEdgeId(null);
              }}
              minZoom={0.1}
              maxZoom={2.5}
              fitView
              fitViewOptions={{ padding: 0.12 }}
              proOptions={{ hideAttribution: true }}
            >
              <Controls position="bottom-left" showInteractive={false} />
              {!isCompact && (
                <MiniMap
                  position="bottom-right"
                  pannable
                  zoomable
                  nodeColor={(n) => {
                    if (n.type === 'industryNode') return '#CBD5E1';
                    if (n.type === 'companyNode') {
                      const market = (n.data as { company?: { market?: string } })?.company?.market;
                      return market === 'US' ? '#DC2626' : '#475569';
                    }
                    return '#1D4ED8';
                  }}
                  maskColor="rgba(241, 245, 249, 0.72)"
                />
              )}
            </ReactFlow>
          )}

          {/* Compact Bottom Legend */}
          <div className="scg-legend-bar" aria-label="圖例說明">
            {selectedFocusSummary || hoveredNodeId ? (
              <>
                <span className="scg-legend-item">
                  <i className="scg-line-sample line-focus-up" /> 上游供應商（輸入）
                </span>
                <span className="scg-legend-item">
                  <i className="scg-line-sample line-focus-down" /> 下游客戶（輸出）
                </span>
                <span className="scg-legend-item">
                  <i className="scg-line-sample line-disrupted" /> 斷鏈／停供
                </span>
                <span className="scg-legend-item">
                  <i className="scg-us-ring-sample" /> 美股廠商
                </span>
              </>
            ) : (
              <>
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
                <span className="scg-legend-item">
                  <i className="scg-us-ring-sample" /> 美股廠商
                </span>
              </>
            )}
          </div>
        </div>

        {/* Mobile/Tablet Backdrop Scrim behind slide-over Inspector */}
        {inspectorOpen && isCompact && (
          <div
            className="scg-drawer-scrim"
            aria-hidden="true"
            onClick={() => setInspectorOpen(false)}
          />
        )}

        {/* Right Inspector & Disruption Simulator */}
        {inspectorOpen && (
          <InspectorPanel
            dataset={dataset}
            selection={selection}
            activeTab={inspectorTab}
            onTabChange={setInspectorTab}
            onSelect={(target) => {
              navigateToSelection(target);
              setInspectorTab('detail');
            }}
            backLabel={backLabel}
            onGoBack={handleNavigateBack}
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
            savedAnalyses={savedAnalyses}
            onSaveBookmark={handleSaveBookmark}
            onApplyBookmark={handleApplyBookmark}
            onDeleteBookmark={handleDeleteBookmark}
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
            onCreateSupplyEdge={(preset) =>
              setEditorModal({ kind: 'supply_edge', initial: preset })
            }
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

      <CsvSheetsModal
        key={csvModalState.open ? `open-${csvModalState.mode}` : 'closed'}
        open={csvModalState.open}
        initialMode={csvModalState.mode}
        onClose={() => setCsvModalState((prev) => ({ ...prev, open: false }))}
        onImported={loadGraph}
        onEnsureSignedIn={async () => Boolean(await ensureSignedIn())}
      />

      <SchemaModal open={schemaModalOpen} onClose={() => setSchemaModalOpen(false)} />

      {/* Toast */}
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
