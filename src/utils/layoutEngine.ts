import { MarkerType, type Edge, type Node } from '@xyflow/react';
import type {
  Company,
  ComponentCategory,
  DisruptionSimulationResult,
  FullGraphDataset,
  ImpactSeverity,
  Industry,
  ProductGeneration,
  ProductLine,
  SupplyEdge,
  TierResult,
} from '../../shared/types';
import { ROLE_LABELS } from './labels';

export type EdgeDisplayMode = 'smart' | 'focus' | 'all';
export type NodeFocusRelation = 'self' | 'upstream' | 'downstream' | 'both' | null;

export interface GraphViewOptions {
  expandedIds: Set<string>;
  searchQuery: string;
  filterIndustryId: string; // '' = all
  showHistoricalEdges: boolean;
  showEolGenerations: boolean;
  tierResult: TierResult | null;
  disruptionResult: DisruptionSimulationResult | null;
  highlightSubstituteGenIds: Set<string>;
}

export interface EdgeFocusOptions {
  expandedCount: number;
  edgeDisplayMode: EdgeDisplayMode;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  hoveredNodeId: string | null;
  hoveredEdgeId: string | null;
  hasTierMode: boolean;
  hasDisruptionMode: boolean;
}

export interface FocusSummary {
  label: string;
  upstreamCount: number;
  downstreamCount: number;
  internalCount: number;
  isEdge: boolean;
}

export interface IndustryNodeData extends Record<string, unknown> {
  kind: 'industry';
  industry: Industry;
  isTopLevel: boolean;
  isExpanded: boolean;
  companyCount: number;
  genCount: number;
  disruptedCount: number;
  dimmed: boolean;
  softDimmed: boolean;
  isSelected: boolean;
  focusRelation: NodeFocusRelation;
  onToggleExpand: (nodeId: string) => void;
}

export interface CompanyNodeData extends Record<string, unknown> {
  kind: 'company';
  company: Company;
  primaryIndustryColor: string;
  secondaryIndustryNames: string[];
  isExpanded: boolean;
  lineCount: number;
  genCount: number;
  tierBadge: number | null;
  disruptionRole: 'origin' | ImpactSeverity | null;
  isSubstituteMatch: boolean;
  dimmed: boolean;
  softDimmed: boolean;
  isSelected: boolean;
  focusRelation: NodeFocusRelation;
  onToggleExpand: (nodeId: string) => void;
  onQuickSimulate: (companyId: string) => void;
  onQuickTier: (companyId: string) => void;
}

export interface ProductGenNodeData extends Record<string, unknown> {
  kind: 'generation';
  generation: ProductGeneration;
  productLine: ProductLine;
  company: Company;
  category: ComponentCategory;
  tierBadge: number | null;
  disruptionRole: 'origin' | ImpactSeverity | null;
  isSubstituteMatch: boolean;
  dimmed: boolean;
  softDimmed: boolean;
  isSelected: boolean;
  focusRelation: NodeFocusRelation;
}

export interface AggregatedEdgeData extends Record<string, unknown> {
  underlyingEdgeIds: string[];
  isAggregated: boolean;
  soleCount: number;
  disruptedCount: number;
  isDirectOriginAffected: boolean;
  isSimulatedAffected: boolean;
  isQualOrBackup: boolean;
  baseDimmed: boolean;
  baseStroke: string;
  baseStrokeWidth: number;
  baseStrokeDasharray?: string;
  baseAnimated: boolean;
  labelText: string;
}

export type AppGraphNode = Node<IndustryNodeData | CompanyNodeData | ProductGenNodeData>;
export type AppGraphEdge = Edge<AggregatedEdgeData>;

export interface BaseGraphLayout {
  nodes: AppGraphNode[];
  edges: AppGraphEdge[];
  descendantsByNodeId: Map<string, Set<string>>;
  ancestorsByNodeId: Map<string, Set<string>>;
  nodeLabelById: Map<string, string>;
}

interface BoxSize {
  width: number;
  height: number;
}

const DIMS = {
  topCollapsed: { width: 316, height: 106 },
  subCollapsed: { width: 282, height: 84 },
  companyCollapsed: { width: 280, height: 92 },
  genCard: { width: 286, height: 68 },
  topHeader: 50,
  subHeader: 44,
  companyHeader: 66,
  padTop: 26,
  padSub: 20,
  padCompany: 12,
  gapTopCol: 164,
  gapTopRow: 44,
  gapSubCol: 88,
  gapSubRow: 32,
  gapCompanyCol: 68,
  gapCompanyRow: 22,
  gapGenRow: 10,
};

/**
 * Longest-path topological column layering (handles cycles gracefully via fallback).
 */
function assignTopologicalColumns(
  itemIds: string[],
  directedPairs: Array<[string, string]>,
  fallbackOrder: Map<string, number>,
): Map<string, number> {
  const idSet = new Set(itemIds);
  const adj = new Map<string, Set<string>>();
  const indeg = new Map<string, number>();

  for (const id of itemIds) {
    adj.set(id, new Set());
    indeg.set(id, 0);
  }

  for (const [u, v] of directedPairs) {
    if (u === v || !idSet.has(u) || !idSet.has(v)) continue;
    const neighbors = adj.get(u)!;
    if (!neighbors.has(v)) {
      neighbors.add(v);
      indeg.set(v, (indeg.get(v) ?? 0) + 1);
    }
  }

  const rank = new Map<string, number>();
  const queue: string[] = itemIds
    .filter((id) => (indeg.get(id) ?? 0) === 0)
    .sort((a, b) => (fallbackOrder.get(a) ?? 0) - (fallbackOrder.get(b) ?? 0));

  for (const id of queue) rank.set(id, 0);

  let idx = 0;
  while (idx < queue.length) {
    const u = queue[idx++];
    const uRank = rank.get(u) ?? 0;
    for (const v of adj.get(u) ?? []) {
      const candidate = uRank + 1;
      if ((rank.get(v) ?? -1) < candidate) {
        rank.set(v, candidate);
      }
      const nextIn = (indeg.get(v) ?? 1) - 1;
      indeg.set(v, nextIn);
      if (nextIn === 0) {
        queue.push(v);
      }
    }
  }

  // Any remaining nodes in cycles get deterministic rank
  for (const id of itemIds) {
    if (!rank.has(id)) {
      rank.set(id, 0);
    }
  }

  return rank;
}

function layoutColumnsGrid(
  itemIds: string[],
  sizes: Map<string, BoxSize>,
  ranks: Map<string, number>,
  fallbackOrder: Map<string, number>,
  colGap: number,
  rowGap: number,
  offsetX: number,
  offsetY: number,
): { positions: Map<string, { x: number; y: number }>; totalWidth: number; totalHeight: number } {
  const byCol = new Map<number, string[]>();
  for (const id of itemIds) {
    const r = ranks.get(id) ?? 0;
    const list = byCol.get(r) ?? [];
    list.push(id);
    byCol.set(r, list);
  }

  const colKeys = Array.from(byCol.keys()).sort((a, b) => a - b);
  const positions = new Map<string, { x: number; y: number }>();

  let curX = offsetX;
  let maxH = 0;

  for (let ci = 0; ci < colKeys.length; ci++) {
    const colItems = (byCol.get(colKeys[ci]) ?? []).sort(
      (a, b) => (fallbackOrder.get(a) ?? 0) - (fallbackOrder.get(b) ?? 0),
    );
    let colMaxW = 0;
    let curY = offsetY;

    for (let ri = 0; ri < colItems.length; ri++) {
      const id = colItems[ri];
      const sz = sizes.get(id) ?? { width: 240, height: 90 };
      positions.set(id, { x: curX, y: curY });
      colMaxW = Math.max(colMaxW, sz.width);
      curY += sz.height + (ri < colItems.length - 1 ? rowGap : 0);
    }

    maxH = Math.max(maxH, curY - offsetY);
    curX += colMaxW + (ci < colKeys.length - 1 ? colGap : 0);
  }

  return {
    positions,
    totalWidth: Math.max(0, curX - offsetX),
    totalHeight: maxH,
  };
}

export function buildNestedGraphElements(
  dataset: FullGraphDataset,
  options: GraphViewOptions,
  callbacks: {
    onToggleExpand: (nodeId: string) => void;
    onQuickSimulate: (companyId: string) => void;
    onQuickTier: (companyId: string) => void;
  },
): BaseGraphLayout {
  const industryById = new Map(dataset.industries.map((i) => [i.id, i]));
  const categoryById = new Map(dataset.component_categories.map((c) => [c.id, c]));
  const companyById = new Map(dataset.companies.map((c) => [c.id, c]));
  const lineById = new Map(dataset.product_lines.map((l) => [l.id, l]));
  const genById = new Map(dataset.product_generations.map((g) => [g.id, g]));

  // Map every industry to its top-level ancestor industry
  const topIndustryOf = (indId: string): string => {
    const ind = industryById.get(indId);
    if (!ind) return indId;
    return ind.parent_industry_id && industryById.has(ind.parent_industry_id)
      ? ind.parent_industry_id
      : ind.id;
  };

  // Helper: map generation -> company -> industry -> top industry
  const genToCompanyId = new Map<string, string>();
  const companyToLines = new Map<string, ProductLine[]>();
  const companyToGens = new Map<string, ProductGeneration[]>();

  for (const line of dataset.product_lines) {
    const arr = companyToLines.get(line.company_id) ?? [];
    arr.push(line);
    companyToLines.set(line.company_id, arr);
  }

  for (const gen of dataset.product_generations) {
    const line = lineById.get(gen.product_line_id);
    if (!line) continue;
    genToCompanyId.set(gen.id, line.company_id);
    if (!options.showEolGenerations && gen.lifecycle_status === 'eol') continue;
    const arr = companyToGens.get(line.company_id) ?? [];
    arr.push(gen);
    companyToGens.set(line.company_id, arr);
  }

  // Sort generations inside each company cleanly by product line + generation order
  for (const [cid, gens] of companyToGens.entries()) {
    gens.sort((a, b) => {
      if (a.product_line_id !== b.product_line_id) {
        return a.product_line_id.localeCompare(b.product_line_id);
      }
      return a.generation_order - b.generation_order;
    });
    companyToGens.set(cid, gens);
  }

  // Filter supply edges according to view options
  const activeEdges = dataset.supply_edges.filter((e) => {
    if (!options.showHistoricalEdges && (e.status === 'replaced' || e.status === 'ended')) {
      return false;
    }
    return genById.has(e.from_product_gen_id) && genById.has(e.to_product_gen_id);
  });

  // Search / Industry filter matching
  const q = options.searchQuery.trim().toLowerCase();
  const matchedCompanyIds = new Set<string>();
  const matchedGenIds = new Set<string>();

  const filterIndMatches = (c: Company): boolean => {
    if (!options.filterIndustryId) return true;
    const fId = options.filterIndustryId;
    if (c.primary_industry_id === fId || topIndustryOf(c.primary_industry_id) === fId) return true;
    return c.secondary_industry_ids.some((sid) => sid === fId || topIndustryOf(sid) === fId);
  };

  for (const c of dataset.companies) {
    const indOk = filterIndMatches(c);
    const gens = companyToGens.get(c.id) ?? [];
    const compTextMatch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.ticker.toLowerCase().includes(q) ||
      (industryById.get(c.primary_industry_id)?.name.toLowerCase().includes(q) ?? false);

    let anyGenMatch = false;
    for (const g of gens) {
      const line = lineById.get(g.product_line_id);
      const cat = line ? categoryById.get(line.component_category_id) : undefined;
      const gMatch =
        !q ||
        compTextMatch ||
        g.generation_name.toLowerCase().includes(q) ||
        g.spec_grade.toLowerCase().includes(q) ||
        g.spec_tags.some((t) => t.toLowerCase().includes(q)) ||
        (line?.name.toLowerCase().includes(q) ?? false) ||
        (cat?.name.toLowerCase().includes(q) ?? false);
      if (indOk && gMatch) {
        matchedGenIds.add(g.id);
        anyGenMatch = true;
      }
    }
    if (indOk && (compTextMatch || anyGenMatch)) {
      matchedCompanyIds.add(c.id);
    }
  }

  const isFiltering = q.length > 0 || options.filterIndustryId.length > 0;

  // Determine disruption & tier highlighting helpers
  const sim = options.disruptionResult;
  const originCompanySet = new Set(sim?.originCompanyIds ?? []);
  const originGenSet = new Set(sim?.originProductGenIds ?? []);
  const affectedEdgeSet = new Set(sim?.affectedEdgeIds ?? []);

  const getCompanyDisruption = (cid: string): 'origin' | ImpactSeverity | null => {
    if (!sim) return null;
    if (originCompanySet.has(cid)) return 'origin';
    return sim.affectedCompanySeverity[cid] ?? null;
  };

  const getGenDisruption = (gid: string): 'origin' | ImpactSeverity | null => {
    if (!sim) return null;
    if (originGenSet.has(gid)) return 'origin';
    return sim.affectedGenerationSeverity[gid] ?? null;
  };

  const isCompanyDimmed = (cid: string): boolean => {
    if (isFiltering && !matchedCompanyIds.has(cid)) return true;
    if (options.tierResult && options.tierResult.companyTiers[cid] === undefined) return true;
    if (sim && !getCompanyDisruption(cid)) {
      // Keep substitute candidates bright!
      const gens = companyToGens.get(cid) ?? [];
      const hasSub = gens.some((g) => options.highlightSubstituteGenIds.has(g.id));
      if (!hasSub) return true;
    }
    return false;
  };

  const isGenDimmed = (gid: string, cid: string): boolean => {
    if (isFiltering && !matchedGenIds.has(gid)) return true;
    if (options.tierResult && options.tierResult.generationTiers[gid] === undefined) return true;
    if (sim && !getGenDisruption(gid) && !options.highlightSubstituteGenIds.has(gid)) {
      return isCompanyDimmed(cid);
    }
    return false;
  };

  // Group industries into top-level & sub-industries
  const topIndustries = dataset.industries
    .filter((i) => !i.parent_industry_id || !industryById.has(i.parent_industry_id))
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name, 'zh-Hant'));

  const subIndustriesByParent = new Map<string, Industry[]>();
  for (const ind of dataset.industries) {
    if (ind.parent_industry_id && industryById.has(ind.parent_industry_id)) {
      const list = subIndustriesByParent.get(ind.parent_industry_id) ?? [];
      list.push(ind);
      subIndustriesByParent.set(ind.parent_industry_id, list);
    }
  }
  for (const list of subIndustriesByParent.values()) {
    list.sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name, 'zh-Hant'));
  }

  const companiesByIndustry = new Map<string, Company[]>();
  for (const c of dataset.companies) {
    const list = companiesByIndustry.get(c.primary_industry_id) ?? [];
    list.push(c);
    companiesByIndustry.set(c.primary_industry_id, list);
  }

  // Count stats per industry (including sub-industries)
  const industryStats = new Map<string, { companies: number; gens: number; disrupted: number }>();
  for (const ind of dataset.industries) {
    const subs = subIndustriesByParent.get(ind.id) ?? [];
    const relatedIndIds = new Set([ind.id, ...subs.map((s) => s.id)]);
    let compCount = 0;
    let genCount = 0;
    let disrupted = 0;
    for (const c of dataset.companies) {
      if (!relatedIndIds.has(c.primary_industry_id)) continue;
      compCount++;
      genCount += (companyToGens.get(c.id) ?? []).length;
      if (
        c.health_status === 'disrupted' ||
        c.health_status === 'bankrupt' ||
        c.health_status === 'warning' ||
        getCompanyDisruption(c.id)
      ) {
        disrupted++;
      }
    }
    industryStats.set(ind.id, { companies: compCount, gens: genCount, disrupted });
  }

  // Build supply pairs at company / sub-industry / top-industry levels for topological left-to-right layout
  const companyPairs: Array<[string, string]> = [];
  const indPairs: Array<[string, string]> = [];
  const topIndPairs: Array<[string, string]> = [];

  for (const e of activeEdges) {
    const fromCid = genToCompanyId.get(e.from_product_gen_id);
    const toCid = genToCompanyId.get(e.to_product_gen_id);
    if (!fromCid || !toCid) continue;
    companyPairs.push([fromCid, toCid]);

    const fromC = companyById.get(fromCid);
    const toC = companyById.get(toCid);
    if (!fromC || !toC) continue;
    indPairs.push([fromC.primary_industry_id, toC.primary_industry_id]);
    topIndPairs.push([topIndustryOf(fromC.primary_industry_id), topIndustryOf(toC.primary_industry_id)]);
  }

  // --- Bottom-up size calculation & relative positioning ---

  const companySizes = new Map<string, BoxSize>();
  const genRelPositions = new Map<string, { x: number; y: number }>();

  for (const c of dataset.companies) {
    const cNodeId = `co:${c.id}`;
    const isExpanded = options.expandedIds.has(cNodeId);
    const gens = companyToGens.get(c.id) ?? [];
    if (!isExpanded || gens.length === 0) {
      companySizes.set(c.id, { ...DIMS.companyCollapsed });
    } else {
      let curY = DIMS.companyHeader;
      for (let i = 0; i < gens.length; i++) {
        genRelPositions.set(gens[i].id, { x: DIMS.padCompany, y: curY });
        curY += DIMS.genCard.height + (i < gens.length - 1 ? DIMS.gapGenRow : 0);
      }
      companySizes.set(c.id, {
        width: DIMS.genCard.width + DIMS.padCompany * 2,
        height: curY + DIMS.padCompany,
      });
    }
  }

  // Sub-industry box sizing & internal company positions
  const subSizes = new Map<string, BoxSize>();
  const companyRelPositions = new Map<string, { x: number; y: number }>();

  const layoutCompaniesInsideContainer = (
    comps: Company[],
    headerH: number,
    pad: number,
  ): BoxSize => {
    const cIds = comps.map((c) => c.id);
    const fallback = new Map(comps.map((c, idx) => [c.id, idx]));
    const ranks = assignTopologicalColumns(cIds, companyPairs, fallback);
    const { positions, totalWidth, totalHeight } = layoutColumnsGrid(
      cIds,
      companySizes,
      ranks,
      fallback,
      DIMS.gapCompanyCol,
      DIMS.gapCompanyRow,
      pad,
      headerH,
    );
    for (const [cid, pos] of positions.entries()) {
      companyRelPositions.set(cid, pos);
    }
    return {
      width: Math.max(DIMS.subCollapsed.width, totalWidth + pad * 2),
      height: Math.max(DIMS.subCollapsed.height, headerH + totalHeight + pad),
    };
  };

  for (const ind of dataset.industries) {
    if (!ind.parent_industry_id || !industryById.has(ind.parent_industry_id)) continue;
    const subNodeId = `ind:${ind.id}`;
    const comps = companiesByIndustry.get(ind.id) ?? [];
    if (!options.expandedIds.has(subNodeId) || comps.length === 0) {
      subSizes.set(ind.id, { ...DIMS.subCollapsed });
    } else {
      subSizes.set(ind.id, layoutCompaniesInsideContainer(comps, DIMS.subHeader, DIMS.padSub));
    }
  }

  // Top-level industry sizing & internal sub-industry (or direct company) positioning
  const topSizes = new Map<string, BoxSize>();
  const subRelPositions = new Map<string, { x: number; y: number }>();

  for (const top of topIndustries) {
    const topNodeId = `ind:${top.id}`;
    const subs = subIndustriesByParent.get(top.id) ?? [];
    const directComps = companiesByIndustry.get(top.id) ?? [];

    if (!options.expandedIds.has(topNodeId) || (subs.length === 0 && directComps.length === 0)) {
      topSizes.set(top.id, { ...DIMS.topCollapsed });
      continue;
    }

    if (subs.length > 0) {
      // Layout sub-industries topologically left-to-right inside top industry
      const subIds = subs.map((s) => s.id);
      const fallback = new Map(subs.map((s, idx) => [s.id, s.sort_order * 10 + idx]));
      const ranks = assignTopologicalColumns(subIds, indPairs, fallback);
      const { positions, totalWidth, totalHeight } = layoutColumnsGrid(
        subIds,
        subSizes,
        ranks,
        fallback,
        DIMS.gapSubCol,
        DIMS.gapSubRow,
        DIMS.padTop,
        DIMS.topHeader,
      );
      for (const [sid, pos] of positions.entries()) {
        subRelPositions.set(sid, pos);
      }

      // If any companies are assigned directly to the parent industry too, stack them cleanly at bottom
      let extraH = 0;
      let maxW = totalWidth;
      if (directComps.length > 0) {
        const dcIds = directComps.map((c) => c.id);
        const dcFallback = new Map(directComps.map((c, idx) => [c.id, idx]));
        const dcRanks = assignTopologicalColumns(dcIds, companyPairs, dcFallback);
        const dcLayout = layoutColumnsGrid(
          dcIds,
          companySizes,
          dcRanks,
          dcFallback,
          DIMS.gapCompanyCol,
          DIMS.gapCompanyRow,
          DIMS.padTop,
          DIMS.topHeader + totalHeight + DIMS.gapSubRow,
        );
        for (const [cid, pos] of dcLayout.positions.entries()) {
          companyRelPositions.set(cid, pos);
        }
        extraH = DIMS.gapSubRow + dcLayout.totalHeight;
        maxW = Math.max(maxW, dcLayout.totalWidth);
      }

      topSizes.set(top.id, {
        width: Math.max(DIMS.topCollapsed.width, maxW + DIMS.padTop * 2),
        height: Math.max(DIMS.topCollapsed.height, DIMS.topHeader + totalHeight + extraH + DIMS.padTop),
      });
    } else {
      // 1-level industry box directly containing companies (e.g. 網通與光通訊)
      const sz = layoutCompaniesInsideContainer(directComps, DIMS.topHeader, DIMS.padTop);
      topSizes.set(top.id, {
        width: Math.max(DIMS.topCollapsed.width, sz.width),
        height: Math.max(DIMS.topCollapsed.height, sz.height),
      });
    }
  }

  // Top-level global topological layout (left-to-right across related industries)
  const topIds = topIndustries.map((t) => t.id);
  const topFallback = new Map(topIndustries.map((t, idx) => [t.id, t.sort_order * 10 + idx]));
  const topRanks = assignTopologicalColumns(topIds, topIndPairs, topFallback);
  const { positions: topPositions } = layoutColumnsGrid(
    topIds,
    topSizes,
    topRanks,
    topFallback,
    DIMS.gapTopCol,
    DIMS.gapTopRow,
    40,
    40,
  );

  // --- Emit React Flow Nodes in strict Parent-before-Child order ---

  const nodes: AppGraphNode[] = [];
  const visibleNodeIds = new Set<string>();
  const nodeLabelById = new Map<string, string>();
  const parentByNodeId = new Map<string, string>();

  const isIndustryDimmed = (indId: string): boolean => {
    const subs = subIndustriesByParent.get(indId) ?? [];
    const rel = new Set([indId, ...subs.map((s) => s.id)]);
    const comps = dataset.companies.filter((c) => rel.has(c.primary_industry_id));
    if (comps.length === 0) return isFiltering;
    return comps.every((c) => isCompanyDimmed(c.id));
  };

  for (const top of topIndustries) {
    const topNodeId = `ind:${top.id}`;
    const topExpanded = options.expandedIds.has(topNodeId);
    const sz = topSizes.get(top.id) ?? DIMS.topCollapsed;
    const pos = topPositions.get(top.id) ?? { x: 40, y: 40 };
    const stats = industryStats.get(top.id) ?? { companies: 0, gens: 0, disrupted: 0 };

    visibleNodeIds.add(topNodeId);
    nodeLabelById.set(topNodeId, top.name);
    nodes.push({
      id: topNodeId,
      type: 'industryNode',
      position: pos,
      // Expanded containers sit below passive edges (zIndex 3); collapsed cards sit above passive edges (zIndex 4)
      zIndex: topExpanded ? 1 : 4,
      style: { width: sz.width, height: sz.height },
      data: {
        kind: 'industry',
        industry: top,
        isTopLevel: true,
        isExpanded: topExpanded,
        companyCount: stats.companies,
        genCount: stats.gens,
        disruptedCount: stats.disrupted,
        dimmed: isIndustryDimmed(top.id),
        softDimmed: false,
        isSelected: false,
        focusRelation: null,
        onToggleExpand: callbacks.onToggleExpand,
      },
    });

    if (!topExpanded) continue;

    // Emit child sub-industries
    const subs = subIndustriesByParent.get(top.id) ?? [];
    for (const sub of subs) {
      const subNodeId = `ind:${sub.id}`;
      const subExpanded = options.expandedIds.has(subNodeId);
      const subSz = subSizes.get(sub.id) ?? DIMS.subCollapsed;
      const subPos = subRelPositions.get(sub.id) ?? { x: DIMS.padTop, y: DIMS.topHeader };
      const subStats = industryStats.get(sub.id) ?? { companies: 0, gens: 0, disrupted: 0 };

      visibleNodeIds.add(subNodeId);
      nodeLabelById.set(subNodeId, sub.name);
      parentByNodeId.set(subNodeId, topNodeId);
      nodes.push({
        id: subNodeId,
        type: 'industryNode',
        parentId: topNodeId,
        extent: 'parent',
        position: subPos,
        zIndex: subExpanded ? 2 : 4,
        style: { width: subSz.width, height: subSz.height },
        data: {
          kind: 'industry',
          industry: sub,
          isTopLevel: false,
          isExpanded: subExpanded,
          companyCount: subStats.companies,
          genCount: subStats.gens,
          disruptedCount: subStats.disrupted,
          dimmed: isIndustryDimmed(sub.id),
          softDimmed: false,
          isSelected: false,
          focusRelation: null,
          onToggleExpand: callbacks.onToggleExpand,
        },
      });

      if (!subExpanded) continue;

      for (const c of companiesByIndustry.get(sub.id) ?? []) {
        emitCompanyAndGenerations(c, subNodeId, sub.color);
      }
    }

    // Emit companies assigned directly to top-level industry
    for (const c of companiesByIndustry.get(top.id) ?? []) {
      emitCompanyAndGenerations(c, topNodeId, top.color);
    }
  }

  function emitCompanyAndGenerations(c: Company, parentNodeId: string, indColor: string) {
    const cNodeId = `co:${c.id}`;
    const cExpanded = options.expandedIds.has(cNodeId);
    const cSz = companySizes.get(c.id) ?? DIMS.companyCollapsed;
    const cPos = companyRelPositions.get(c.id) ?? { x: 16, y: 48 };
    const gens = companyToGens.get(c.id) ?? [];
    const lines = companyToLines.get(c.id) ?? [];
    const secNames = c.secondary_industry_ids
      .map((id) => industryById.get(id)?.name)
      .filter((x): x is string => Boolean(x));

    const hasSubGen = gens.some((g) => options.highlightSubstituteGenIds.has(g.id));

    visibleNodeIds.add(cNodeId);
    nodeLabelById.set(cNodeId, c.ticker ? `${c.name} (${c.ticker})` : c.name);
    parentByNodeId.set(cNodeId, parentNodeId);
    nodes.push({
      id: cNodeId,
      type: 'companyNode',
      parentId: parentNodeId,
      extent: 'parent',
      position: cPos,
      zIndex: 6,
      style: { width: cSz.width, height: cSz.height },
      data: {
        kind: 'company',
        company: c,
        primaryIndustryColor: indColor,
        secondaryIndustryNames: secNames,
        isExpanded: cExpanded,
        lineCount: lines.length,
        genCount: gens.length,
        tierBadge: options.tierResult ? (options.tierResult.companyTiers[c.id] ?? null) : null,
        disruptionRole: getCompanyDisruption(c.id),
        isSubstituteMatch: hasSubGen,
        dimmed: isCompanyDimmed(c.id),
        softDimmed: false,
        isSelected: false,
        focusRelation: null,
        onToggleExpand: callbacks.onToggleExpand,
        onQuickSimulate: callbacks.onQuickSimulate,
        onQuickTier: callbacks.onQuickTier,
      },
    });

    if (!cExpanded) return;

    for (const g of gens) {
      const line = lineById.get(g.product_line_id);
      const cat = line ? categoryById.get(line.component_category_id) : undefined;
      if (!line || !cat) continue;
      const gNodeId = `gen:${g.id}`;
      const gPos = genRelPositions.get(g.id) ?? { x: DIMS.padCompany, y: DIMS.companyHeader };

      visibleNodeIds.add(gNodeId);
      nodeLabelById.set(gNodeId, `${c.name} · ${g.generation_name}`);
      parentByNodeId.set(gNodeId, cNodeId);
      nodes.push({
        id: gNodeId,
        type: 'generationNode',
        parentId: cNodeId,
        extent: 'parent',
        draggable: false,
        position: gPos,
        zIndex: 10,
        style: { width: DIMS.genCard.width, height: DIMS.genCard.height },
        data: {
          kind: 'generation',
          generation: g,
          productLine: line,
          company: c,
          category: cat,
          tierBadge: options.tierResult ? (options.tierResult.generationTiers[g.id] ?? null) : null,
          disruptionRole: getGenDisruption(g.id),
          isSubstituteMatch: options.highlightSubstituteGenIds.has(g.id),
          dimmed: isGenDimmed(g.id, c.id),
          softDimmed: false,
          isSelected: false,
          focusRelation: null,
        },
      });
    }
  }

  // Build visible descendant & ancestor lookup maps for container-aware focus highlighting
  const descendantsByNodeId = new Map<string, Set<string>>();
  const ancestorsByNodeId = new Map<string, Set<string>>();
  for (const id of visibleNodeIds) {
    descendantsByNodeId.set(id, new Set([id]));
    ancestorsByNodeId.set(id, new Set());
  }
  for (const id of visibleNodeIds) {
    let cur = parentByNodeId.get(id);
    while (cur) {
      descendantsByNodeId.get(cur)?.add(id);
      ancestorsByNodeId.get(id)?.add(cur);
      cur = parentByNodeId.get(cur);
    }
  }

  // --- Edge Roll-up Projection to Deepest Visible Ancestors ---

  const resolveVisibleNode = (genId: string): string | null => {
    const gNode = `gen:${genId}`;
    if (visibleNodeIds.has(gNode)) return gNode;
    const cid = genToCompanyId.get(genId);
    if (!cid) return null;
    const cNode = `co:${cid}`;
    if (visibleNodeIds.has(cNode)) return cNode;
    const comp = companyById.get(cid);
    if (!comp) return null;
    const indNode = `ind:${comp.primary_industry_id}`;
    if (visibleNodeIds.has(indNode)) return indNode;
    const topNode = `ind:${topIndustryOf(comp.primary_industry_id)}`;
    if (visibleNodeIds.has(topNode)) return topNode;
    return null;
  };

  const bundleMap = new Map<
    string,
    {
      source: string;
      target: string;
      edges: SupplyEdge[];
    }
  >();

  for (const edge of activeEdges) {
    const src = resolveVisibleNode(edge.from_product_gen_id);
    const tgt = resolveVisibleNode(edge.to_product_gen_id);
    if (!src || !tgt || src === tgt) continue;
    const key = `${src}=>${tgt}`;
    const bucket = bundleMap.get(key) ?? { source: src, target: tgt, edges: [] };
    bucket.edges.push(edge);
    bundleMap.set(key, bucket);
  }

  const rfEdges: AppGraphEdge[] = [];

  for (const [key, bucket] of bundleMap.entries()) {
    const isAgg = bucket.edges.length > 1 || !bucket.source.startsWith('gen:') || !bucket.target.startsWith('gen:');
    const soleCount = bucket.edges.filter((e) => e.supply_role === 'sole').length;
    const realDisruptedCount = bucket.edges.filter((e) => e.status === 'disrupted').length;
    const simAffected = bucket.edges.some((e) => affectedEdgeSet.has(e.id));
    const isDirectOriginAffected = bucket.edges.some(
      (e) =>
        e.status === 'disrupted' ||
        (sim?.originEdgeIds.includes(e.id) ?? false) ||
        originGenSet.has(e.from_product_gen_id),
    );
    const isQualOrBackup = bucket.edges.every(
      (e) => e.status === 'qualification' || e.status === 'backup' || e.supply_role === 'secondary' || e.supply_role === 'backup',
    );

    // Check base dimming under tier / search / simulation
    let baseDimmed = false;
    if (options.tierResult) {
      const anyInTier = bucket.edges.some(
        (e) =>
          options.tierResult!.generationTiers[e.from_product_gen_id] !== undefined &&
          options.tierResult!.generationTiers[e.to_product_gen_id] !== undefined,
      );
      if (!anyInTier) baseDimmed = true;
    } else if (sim && !simAffected) {
      baseDimmed = true;
    } else if (isFiltering) {
      const anyMatch = bucket.edges.some(
        (e) =>
          matchedGenIds.has(e.from_product_gen_id) || matchedGenIds.has(e.to_product_gen_id),
      );
      if (!anyMatch) baseDimmed = true;
    }

    let labelText = '';
    if (!isAgg) {
      const single = bucket.edges[0];
      const roleStr = ROLE_LABELS[single.supply_role];
      const pctStr = single.share_pct !== null ? ` ${single.share_pct}%` : '';
      if (single.status === 'disrupted' || (sim && isDirectOriginAffected)) {
        labelText = `斷鏈 · ${roleStr}${pctStr}`;
      } else if (single.status === 'qualification') {
        labelText = `認證中 · ${roleStr}`;
      } else {
        labelText = `${roleStr}${pctStr}`;
      }
    } else {
      const parts = [`${bucket.edges.length} 條`];
      if (realDisruptedCount > 0 || (sim && isDirectOriginAffected)) {
        parts.push('斷鏈');
      } else if (soleCount > 0) {
        parts.push(`${soleCount} 獨供`);
      }
      labelText = parts.join(' · ');
    }

    let baseStroke = '#64748B';
    let baseStrokeWidth = 1.6;
    let baseStrokeDasharray: string | undefined;
    let baseAnimated = false;

    if (realDisruptedCount > 0 || (sim && isDirectOriginAffected)) {
      baseStroke = '#DC2626';
      baseStrokeWidth = 2.5;
      baseStrokeDasharray = '6 4';
      baseAnimated = true;
    } else if (sim && simAffected) {
      baseStroke = '#EA580C';
      baseStrokeWidth = 2.2;
      baseAnimated = true;
    } else if (soleCount > 0) {
      baseStroke = '#1E3A5F';
      baseStrokeWidth = isAgg ? 2.0 : 2.2;
    } else if (isQualOrBackup) {
      baseStroke = '#94A3B8';
      baseStrokeWidth = 1.4;
      baseStrokeDasharray = '5 4';
    } else {
      baseStroke = '#475569';
      baseStrokeWidth = isAgg ? 1.7 : 1.5;
    }

    const edgeId = bucket.edges.length === 1 && !isAgg ? bucket.edges[0].id : `agg:${key}`;

    rfEdges.push({
      id: edgeId,
      source: bucket.source,
      target: bucket.target,
      type: 'default',
      animated: baseAnimated,
      zIndex: 3,
      data: {
        underlyingEdgeIds: bucket.edges.map((e) => e.id),
        isAggregated: isAgg,
        soleCount,
        disruptedCount: realDisruptedCount,
        isDirectOriginAffected,
        isSimulatedAffected: simAffected,
        isQualOrBackup,
        baseDimmed,
        baseStroke,
        baseStrokeWidth,
        baseStrokeDasharray,
        baseAnimated,
        labelText,
      },
    });
  }

  return {
    nodes,
    edges: rfEdges,
    descendantsByNodeId,
    ancestorsByNodeId,
    nodeLabelById,
  };
}

const EDGE_LABEL_FONT = "'JetBrains Mono', 'Noto Sans TC', monospace";

/**
 * Fast O(V + E) visual styling pass that separates interactive hover/selection/edge-mode
 * transitions from structural layout computation.
 */
export function applyGraphFocusAndEdgeUX(
  base: BaseGraphLayout,
  opts: EdgeFocusOptions,
): {
  nodes: AppGraphNode[];
  edges: AppGraphEdge[];
  selectedFocusSummary: FocusSummary | null;
} {
  const edgeById = new Map(base.edges.map((e) => [e.id, e]));

  const validHoveredEdgeId =
    opts.hoveredEdgeId && edgeById.has(opts.hoveredEdgeId) ? opts.hoveredEdgeId : null;
  const validHoveredNodeId =
    opts.hoveredNodeId && base.descendantsByNodeId.has(opts.hoveredNodeId) ? opts.hoveredNodeId : null;
  const validSelectedEdgeId =
    opts.selectedEdgeId && edgeById.has(opts.selectedEdgeId) ? opts.selectedEdgeId : null;
  const validSelectedNodeId =
    opts.selectedNodeId && base.descendantsByNodeId.has(opts.selectedNodeId) ? opts.selectedNodeId : null;

  // Active visual focus priority: hovered edge > hovered node > selected edge > selected node
  let activeEdgeId: string | null = null;
  let activeNodeId: string | null = null;
  let isHoverPreview = false;

  if (validHoveredEdgeId) {
    activeEdgeId = validHoveredEdgeId;
    isHoverPreview = validHoveredEdgeId !== validSelectedEdgeId;
  } else if (validHoveredNodeId) {
    activeNodeId = validHoveredNodeId;
    isHoverPreview = validHoveredNodeId !== validSelectedNodeId;
  } else if (validSelectedEdgeId) {
    activeEdgeId = validSelectedEdgeId;
  } else if (validSelectedNodeId) {
    activeNodeId = validSelectedNodeId;
  }

  const hasFocus = activeNodeId !== null || activeEdgeId !== null;
  const isExpandedView = opts.expandedCount > 0;
  const hasAnalysisMode = opts.hasTierMode || opts.hasDisruptionMode;

  // Compute directional relations for active visual focus
  type EdgeDir = 'upstream' | 'downstream' | 'internal' | 'edge';
  const edgeDirectionMap = new Map<string, EdgeDir>();
  const upstreamNeighborIds = new Set<string>();
  const downstreamNeighborIds = new Set<string>();
  const focusSelfIds = new Set<string>();
  let activeInternalCount = 0;

  if (activeNodeId) {
    const focusSet = base.descendantsByNodeId.get(activeNodeId) ?? new Set([activeNodeId]);
    for (const id of focusSet) focusSelfIds.add(id);

    for (const edge of base.edges) {
      const srcIn = focusSet.has(edge.source);
      const tgtIn = focusSet.has(edge.target);
      if (!srcIn && tgtIn) {
        edgeDirectionMap.set(edge.id, 'upstream');
        upstreamNeighborIds.add(edge.source);
      } else if (srcIn && !tgtIn) {
        edgeDirectionMap.set(edge.id, 'downstream');
        downstreamNeighborIds.add(edge.target);
      } else if (srcIn && tgtIn) {
        edgeDirectionMap.set(edge.id, 'internal');
        activeInternalCount += 1;
      }
    }
  } else if (activeEdgeId) {
    const focusedEdge = edgeById.get(activeEdgeId);
    if (focusedEdge) {
      edgeDirectionMap.set(focusedEdge.id, 'edge');
      upstreamNeighborIds.add(focusedEdge.source);
      downstreamNeighborIds.add(focusedEdge.target);
    }
  }

  // Compute persistent FocusSummary for the selected item (so top-left banner stays stable while hovering)
  let selectedFocusSummary: FocusSummary | null = null;
  if (validSelectedNodeId) {
    const selSet = base.descendantsByNodeId.get(validSelectedNodeId) ?? new Set([validSelectedNodeId]);
    let up = 0;
    let down = 0;
    let internal = 0;
    for (const edge of base.edges) {
      const srcIn = selSet.has(edge.source);
      const tgtIn = selSet.has(edge.target);
      if (!srcIn && tgtIn) up += 1;
      else if (srcIn && !tgtIn) down += 1;
      else if (srcIn && tgtIn) internal += 1;
    }
    selectedFocusSummary = {
      label: base.nodeLabelById.get(validSelectedNodeId) ?? validSelectedNodeId,
      upstreamCount: up,
      downstreamCount: down,
      internalCount: internal,
      isEdge: false,
    };
  } else if (validSelectedEdgeId) {
    const selEdge = edgeById.get(validSelectedEdgeId);
    if (selEdge) {
      const srcLabel = base.nodeLabelById.get(selEdge.source) ?? selEdge.source;
      const tgtLabel = base.nodeLabelById.get(selEdge.target) ?? selEdge.target;
      selectedFocusSummary = {
        label: `${srcLabel} → ${tgtLabel}`,
        upstreamCount: 1,
        downstreamCount: 1,
        internalCount: 0,
        isEdge: true,
      };
    }
  }

  // Keep ancestor containers of focused & neighbor nodes bright so expanded frames never look patchy
  const brightContainerIds = new Set<string>();
  const markBrightAncestors = (id: string) => {
    const ancs = base.ancestorsByNodeId.get(id);
    if (!ancs) return;
    for (const a of ancs) brightContainerIds.add(a);
  };
  for (const id of focusSelfIds) markBrightAncestors(id);
  for (const id of upstreamNeighborIds) markBrightAncestors(id);
  for (const id of downstreamNeighborIds) markBrightAncestors(id);

  // Soft-dim non-neighbor nodes ONLY on pinned click selection (never on mouse-sweep hover to avoid flicker!)
  const shouldSoftDimNodes = hasFocus && !isHoverPreview && !hasAnalysisMode;

  const styledNodes: AppGraphNode[] = base.nodes.map((node) => {
    const isSelected = validSelectedNodeId === node.id;
    const isUp = upstreamNeighborIds.has(node.id);
    const isDown = downstreamNeighborIds.has(node.id);
    const isSelf = focusSelfIds.has(node.id);

    let focusRelation: NodeFocusRelation = null;
    if (isSelf && (activeNodeId === node.id || isSelected)) {
      focusRelation = 'self';
    } else if (isUp && isDown) {
      focusRelation = 'both';
    } else if (isUp) {
      focusRelation = 'upstream';
    } else if (isDown) {
      focusRelation = 'downstream';
    }

    const isRelated = isSelf || isUp || isDown || brightContainerIds.has(node.id);
    const softDimmed =
      shouldSoftDimNodes &&
      !isRelated &&
      !(node.data.kind === 'industry' && node.data.isExpanded);

    // Elevate focused / neighbor leaf cards slightly above sibling cards while staying below active edges (25)
    let zIndex = node.zIndex ?? 4;
    if (focusRelation && !(node.data.kind === 'industry' && node.data.isExpanded)) {
      zIndex = node.data.kind === 'generation' ? 14 : 12;
    }

    return {
      ...node,
      zIndex,
      data: {
        ...node.data,
        isSelected,
        focusRelation,
        softDimmed,
      },
    } as AppGraphNode;
  });

  const activeFocusedEdgeCount = edgeDirectionMap.size;

  const styledEdges: AppGraphEdge[] = base.edges.map((edge) => {
    const d = edge.data!;
    const dir = edgeDirectionMap.get(edge.id) ?? null;
    const isDirectEdgeSelected = validSelectedEdgeId === edge.id || activeEdgeId === edge.id;
    const isAlertEdge = d.disruptedCount > 0 || (opts.hasDisruptionMode && d.isSimulatedAffected);

    // 1. Edge is directly part of the active focus (hover or click)
    if (dir !== null) {
      let stroke = d.baseStroke;
      let strokeWidth = Math.max(2.3, d.baseStrokeWidth + 0.5);
      let strokeDasharray = d.baseStrokeDasharray;
      let animated = true;
      // On high-degree hub nodes (>5 edges), keep curves clean without stacking pills over intermediate cards;
      // hovering or clicking any individual edge (dir === 'edge') always reveals its full pill immediately.
      const allowNodeFocusLabel =
        dir === 'edge' || activeFocusedEdgeCount <= 5 || opts.edgeDisplayMode === 'all';
      let labelText: string | undefined = allowNodeFocusLabel ? d.labelText : undefined;
      let labelColor = '#1E293B';
      let labelBg = '#FFFFFF';
      let labelBorder = '#CBD5E1';

      if (d.disruptedCount > 0 || (opts.hasDisruptionMode && d.isDirectOriginAffected)) {
        stroke = '#DC2626';
        strokeWidth = 2.8;
        strokeDasharray = '6 4';
        labelColor = '#B91C1C';
        labelBg = '#FEF2F2';
        labelBorder = '#FCA5A5';
        labelText = d.labelText;
      } else if (opts.hasDisruptionMode && d.isSimulatedAffected) {
        stroke = '#EA580C';
        strokeWidth = 2.6;
        labelColor = '#C2410C';
        labelBg = '#FFF7ED';
        labelBorder = '#FDBA74';
        labelText = d.labelText;
      } else if (dir === 'upstream') {
        stroke = '#1D4ED8';
        strokeWidth = d.soleCount > 0 ? 2.8 : 2.4;
        labelColor = '#1E40AF';
        labelBg = '#EFF6FF';
        labelBorder = '#93C5FD';
        labelText = allowNodeFocusLabel ? `上游 · ${d.labelText}` : undefined;
      } else if (dir === 'downstream') {
        stroke = '#0F766E';
        strokeWidth = d.soleCount > 0 ? 2.8 : 2.4;
        labelColor = '#115E59';
        labelBg = '#F0FDFA';
        labelBorder = '#5EEAD4';
        labelText = allowNodeFocusLabel ? `下游 · ${d.labelText}` : undefined;
      } else if (dir === 'internal') {
        stroke = '#4F46E5';
        strokeWidth = 2.0;
        animated = false;
        labelColor = '#3730A3';
        labelBg = '#EEF2FF';
        labelBorder = '#C7D2FE';
        labelText = allowNodeFocusLabel && activeInternalCount <= 5 ? d.labelText : undefined;
      } else {
        // Direct edge focus
        stroke = '#1D4ED8';
        strokeWidth = 3.0;
        labelColor = '#1E3A8A';
        labelBg = '#EFF6FF';
        labelBorder = '#3B82F6';
        labelText = d.labelText;
      }

      return {
        ...edge,
        hidden: false,
        zIndex: isDirectEdgeSelected ? 30 : 25,
        animated,
        interactionWidth: 18,
        className: 'scg-edge-active',
        label: labelText,
        labelStyle: {
          fill: labelColor,
          fontSize: 10.5,
          fontWeight: 600,
          fontFamily: EDGE_LABEL_FONT,
        },
        labelBgStyle: {
          fill: labelBg,
          fillOpacity: 0.96,
          stroke: labelBorder,
          strokeWidth: isDirectEdgeSelected ? 1.5 : 1,
        },
        labelBgPadding: [6, 3],
        labelBgBorderRadius: 4,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: stroke,
          width: 16,
          height: 16,
        },
        style: {
          stroke,
          strokeWidth,
          strokeDasharray,
          opacity: 0.98,
        },
      };
    }

    // 2. Something else is focused — fade or hide unrelated edges cleanly
    if (hasFocus) {
      if (opts.edgeDisplayMode === 'focus' && !(opts.hasDisruptionMode && isAlertEdge)) {
        return {
          ...edge,
          hidden: true,
          animated: false,
          zIndex: 3,
          label: undefined,
          className: 'scg-edge-ghost',
        };
      }
      return {
        ...edge,
        hidden: false,
        animated: false,
        zIndex: 3,
        interactionWidth: 0,
        className: 'scg-edge-ghost',
        label: undefined,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: d.baseStroke,
          width: 14,
          height: 14,
        },
        style: {
          stroke: d.baseStroke,
          strokeWidth: 1.15,
          strokeDasharray: d.baseStrokeDasharray,
          opacity: opts.hasDisruptionMode && isAlertEdge ? 0.24 : 0.05,
        },
      };
    }

    // 3. No node/edge focus — Tier or Disruption analysis active
    if (hasAnalysisMode) {
      if (d.baseDimmed) {
        if (opts.edgeDisplayMode === 'focus') {
          return {
            ...edge,
            hidden: true,
            animated: false,
            zIndex: 3,
            label: undefined,
            className: 'scg-edge-ghost',
          };
        }
        return {
          ...edge,
          hidden: false,
          animated: false,
          zIndex: 3,
          interactionWidth: 0,
          className: 'scg-edge-ghost',
          label: undefined,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: d.baseStroke,
            width: 14,
            height: 14,
          },
          style: {
            stroke: d.baseStroke,
            strokeWidth: 1.15,
            strokeDasharray: d.baseStrokeDasharray,
            opacity: 0.06,
          },
        };
      }

      const isCritical = d.disruptedCount > 0 || (opts.hasDisruptionMode && d.isDirectOriginAffected);
      return {
        ...edge,
        hidden: false,
        animated: d.baseAnimated,
        zIndex: 25,
        interactionWidth: 14,
        className: 'scg-edge-active',
        label: d.labelText,
        labelStyle: {
          fill: isCritical ? '#B91C1C' : opts.hasDisruptionMode ? '#C2410C' : '#1E293B',
          fontSize: 10.5,
          fontWeight: 600,
          fontFamily: EDGE_LABEL_FONT,
        },
        labelBgStyle: {
          fill: isCritical ? '#FEF2F2' : '#FFFFFF',
          fillOpacity: 0.94,
          stroke: isCritical ? '#FCA5A5' : '#E2E8F0',
          strokeWidth: 1,
        },
        labelBgPadding: [6, 3],
        labelBgBorderRadius: 4,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: d.baseStroke,
          width: 16,
          height: 16,
        },
        style: {
          stroke: d.baseStroke,
          strokeWidth: d.baseStrokeWidth,
          strokeDasharray: d.baseStrokeDasharray,
          opacity: 0.92,
        },
      };
    }

    // 4. Normal browsing — "focus" mode (hide passive clutter completely except real disruption warnings)
    if (opts.edgeDisplayMode === 'focus') {
      if (isAlertEdge) {
        return {
          ...edge,
          hidden: false,
          animated: true,
          zIndex: 3,
          interactionWidth: 12,
          className: 'scg-edge-passive',
          label: undefined,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: '#DC2626',
            width: 14,
            height: 14,
          },
          style: {
            stroke: '#DC2626',
            strokeWidth: 1.8,
            strokeDasharray: '6 4',
            opacity: 0.55,
          },
        };
      }
      return {
        ...edge,
        hidden: true,
        animated: false,
        zIndex: 3,
        label: undefined,
        className: 'scg-edge-ghost',
      };
    }

    // 5. Normal browsing — "smart" mode (DEFAULT)
    if (opts.edgeDisplayMode === 'smart') {
      if (d.baseDimmed) {
        return {
          ...edge,
          hidden: false,
          animated: false,
          zIndex: 3,
          interactionWidth: 0,
          className: 'scg-edge-ghost',
          label: undefined,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: '#94A3B8',
            width: 13,
            height: 13,
          },
          style: {
            stroke: '#94A3B8',
            strokeWidth: 1.1,
            strokeDasharray: d.baseStrokeDasharray,
            opacity: 0.06,
          },
        };
      }

      if (isExpandedView) {
        // When industries or companies are expanded: calm translucent threads strictly behind cards, NO noisy mid-line pills
        if (isAlertEdge) {
          return {
            ...edge,
            hidden: false,
            animated: true,
            zIndex: 3,
            interactionWidth: 12,
            className: 'scg-edge-passive',
            label: d.labelText,
            labelStyle: {
              fill: '#B91C1C',
              fontSize: 10,
              fontWeight: 600,
              fontFamily: EDGE_LABEL_FONT,
            },
            labelBgStyle: {
              fill: '#FEF2F2',
              fillOpacity: 0.9,
              stroke: '#FCA5A5',
              strokeWidth: 1,
            },
            labelBgPadding: [5, 2],
            labelBgBorderRadius: 4,
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: '#DC2626',
              width: 15,
              height: 15,
            },
            style: {
              stroke: '#DC2626',
              strokeWidth: 2.0,
              strokeDasharray: '6 4',
              opacity: 0.68,
            },
          };
        }

        const quietStroke = d.soleCount > 0 ? '#64748B' : '#94A3B8';
        return {
          ...edge,
          hidden: false,
          animated: false,
          zIndex: 3,
          interactionWidth: 10,
          className: 'scg-edge-passive',
          label: undefined,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: quietStroke,
            width: 13,
            height: 13,
          },
          style: {
            stroke: quietStroke,
            strokeWidth: d.soleCount > 0 ? 1.5 : 1.2,
            strokeDasharray: d.baseStrokeDasharray,
            opacity: d.soleCount > 0 ? 0.3 : 0.22,
          },
        };
      }

      // Collapsed 13-industry macro view: show crisp macro flows & compact summary pills behind cards
      return {
        ...edge,
        hidden: false,
        animated: d.baseAnimated,
        zIndex: 3,
        interactionWidth: 12,
        className: 'scg-edge-passive',
        label: d.labelText,
        labelStyle: {
          fill: isAlertEdge ? '#B91C1C' : '#334155',
          fontSize: 10,
          fontWeight: 600,
          fontFamily: EDGE_LABEL_FONT,
        },
        labelBgStyle: {
          fill: isAlertEdge ? '#FEF2F2' : '#FFFFFF',
          fillOpacity: 0.9,
          stroke: isAlertEdge ? '#FCA5A5' : '#E2E8F0',
          strokeWidth: 1,
        },
        labelBgPadding: [5, 2],
        labelBgBorderRadius: 4,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: d.baseStroke,
          width: 15,
          height: 15,
        },
        style: {
          stroke: d.baseStroke,
          strokeWidth: d.baseStrokeWidth,
          strokeDasharray: d.baseStrokeDasharray,
          opacity: 0.72,
        },
      };
    }

    // 6. Normal browsing — "all" mode (show all edges & labels, still layered cleanly behind cards!)
    return {
      ...edge,
      hidden: false,
      animated: d.baseAnimated,
      zIndex: isAlertEdge ? 20 : 3,
      interactionWidth: 12,
      className: d.baseDimmed ? 'scg-edge-ghost' : 'scg-edge-passive',
      label: d.baseDimmed ? undefined : d.labelText,
      labelStyle: {
        fill: isAlertEdge ? '#B91C1C' : '#1E293B',
        fontSize: 10,
        fontWeight: 600,
        fontFamily: EDGE_LABEL_FONT,
      },
      labelBgStyle: {
        fill: isAlertEdge ? '#FEF2F2' : '#FFFFFF',
        fillOpacity: 0.9,
        stroke: isAlertEdge ? '#FCA5A5' : '#E2E8F0',
        strokeWidth: 1,
      },
      labelBgPadding: [5, 2],
      labelBgBorderRadius: 4,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: d.baseStroke,
        width: 15,
        height: 15,
      },
      style: {
        stroke: d.baseStroke,
        strokeWidth: d.baseStrokeWidth,
        strokeDasharray: d.baseStrokeDasharray,
        opacity: d.baseDimmed ? 0.08 : 0.74,
      },
    };
  });

  return {
    nodes: styledNodes,
    edges: styledEdges,
    selectedFocusSummary,
  };
}
