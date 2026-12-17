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

export interface GraphViewOptions {
  expandedIds: Set<string>;
  searchQuery: string;
  filterIndustryId: string; // '' = all
  showHistoricalEdges: boolean;
  showEolGenerations: boolean;
  tierResult: TierResult | null;
  disruptionResult: DisruptionSimulationResult | null;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  highlightSubstituteGenIds: Set<string>;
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
  isSelected: boolean;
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
  isSelected: boolean;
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
  isSelected: boolean;
}

export interface AggregatedEdgeData extends Record<string, unknown> {
  underlyingEdgeIds: string[];
  isAggregated: boolean;
  soleCount: number;
  disruptedCount: number;
  isSimulatedAffected: boolean;
  labelText: string;
}

export type AppGraphNode = Node<IndustryNodeData | CompanyNodeData | ProductGenNodeData>;
export type AppGraphEdge = Edge<AggregatedEdgeData>;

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
  padTop: 24,
  padSub: 18,
  padCompany: 12,
  gapTopCol: 148,
  gapTopRow: 42,
  gapSubCol: 72,
  gapSubRow: 28,
  gapCompanyCol: 52,
  gapCompanyRow: 18,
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
): { nodes: AppGraphNode[]; edges: AppGraphEdge[] } {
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
    nodes.push({
      id: topNodeId,
      type: 'industryNode',
      position: pos,
      style: { width: sz.width, height: sz.height, zIndex: 1 },
      data: {
        kind: 'industry',
        industry: top,
        isTopLevel: true,
        isExpanded: topExpanded,
        companyCount: stats.companies,
        genCount: stats.gens,
        disruptedCount: stats.disrupted,
        dimmed: isIndustryDimmed(top.id),
        isSelected: options.selectedNodeId === topNodeId,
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
      nodes.push({
        id: subNodeId,
        type: 'industryNode',
        parentId: topNodeId,
        extent: 'parent',
        position: subPos,
        style: { width: subSz.width, height: subSz.height, zIndex: 2 },
        data: {
          kind: 'industry',
          industry: sub,
          isTopLevel: false,
          isExpanded: subExpanded,
          companyCount: subStats.companies,
          genCount: subStats.gens,
          disruptedCount: subStats.disrupted,
          dimmed: isIndustryDimmed(sub.id),
          isSelected: options.selectedNodeId === subNodeId,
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
    nodes.push({
      id: cNodeId,
      type: 'companyNode',
      parentId: parentNodeId,
      extent: 'parent',
      position: cPos,
      style: { width: cSz.width, height: cSz.height, zIndex: 5 },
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
        isSelected: options.selectedNodeId === cNodeId,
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
      nodes.push({
        id: gNodeId,
        type: 'generationNode',
        parentId: cNodeId,
        extent: 'parent',
        draggable: false,
        position: gPos,
        style: { width: DIMS.genCard.width, height: DIMS.genCard.height, zIndex: 10 },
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
          isSelected: options.selectedNodeId === gNodeId,
        },
      });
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

    // Check dimming under tier / search / simulation
    let edgeDimmed = false;
    if (options.tierResult) {
      const anyInTier = bucket.edges.some(
        (e) =>
          options.tierResult!.generationTiers[e.from_product_gen_id] !== undefined &&
          options.tierResult!.generationTiers[e.to_product_gen_id] !== undefined,
      );
      if (!anyInTier) edgeDimmed = true;
    } else if (sim && !simAffected) {
      edgeDimmed = true;
    } else if (isFiltering) {
      const anyMatch = bucket.edges.some(
        (e) =>
          matchedGenIds.has(e.from_product_gen_id) || matchedGenIds.has(e.to_product_gen_id),
      );
      if (!anyMatch) edgeDimmed = true;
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

    let stroke = '#64748B';
    let strokeWidth = 1.6;
    let strokeDasharray: string | undefined;
    let animated = false;

    if (realDisruptedCount > 0 || (sim && isDirectOriginAffected)) {
      stroke = '#DC2626';
      strokeWidth = 2.6;
      strokeDasharray = '6 4';
      animated = true;
    } else if (sim && simAffected) {
      stroke = '#EA580C';
      strokeWidth = 2.2;
      animated = true;
    } else if (soleCount > 0) {
      stroke = '#1E3A5F';
      strokeWidth = isAgg ? 2.1 : 2.3;
    } else if (isQualOrBackup) {
      stroke = '#94A3B8';
      strokeWidth = 1.5;
      strokeDasharray = '5 4';
    } else {
      stroke = '#475569';
      strokeWidth = isAgg ? 1.8 : 1.6;
    }

    const edgeId = bucket.edges.length === 1 && !isAgg ? bucket.edges[0].id : `agg:${key}`;
    const isSelected = options.selectedEdgeId === edgeId;

    rfEdges.push({
      id: edgeId,
      source: bucket.source,
      target: bucket.target,
      type: 'default',
      animated,
      zIndex: simAffected || isSelected ? 30 : 20,
      label: edgeDimmed ? undefined : labelText,
      labelStyle: {
        fill:
          realDisruptedCount > 0 || (sim && isDirectOriginAffected)
            ? '#B91C1C'
            : sim && simAffected
              ? '#C2410C'
              : '#1E293B',
        fontSize: 10.5,
        fontWeight: 600,
        fontFamily: "'JetBrains Mono', 'Noto Sans TC', monospace",
      },
      labelBgStyle: {
        fill:
          realDisruptedCount > 0 || (sim && isDirectOriginAffected)
            ? '#FEF2F2'
            : '#FFFFFF',
        fillOpacity: 0.94,
        stroke: isSelected ? '#1D4ED8' : '#E2E8F0',
        strokeWidth: isSelected ? 1.5 : 1,
      },
      labelBgPadding: [6, 3],
      labelBgBorderRadius: 4,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: isSelected ? '#1D4ED8' : stroke,
        width: 16,
        height: 16,
      },
      style: {
        stroke: isSelected ? '#1D4ED8' : stroke,
        strokeWidth: isSelected ? strokeWidth + 1 : strokeWidth,
        strokeDasharray,
        opacity: edgeDimmed ? 0.14 : 0.92,
      },
      data: {
        underlyingEdgeIds: bucket.edges.map((e) => e.id),
        isAggregated: isAgg,
        soleCount,
        disruptedCount: realDisruptedCount,
        isSimulatedAffected: simAffected,
        labelText,
      },
    });
  }

  return { nodes, edges: rfEdges };
}
