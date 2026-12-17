import type {
  Company,
  ComponentCategory,
  DisruptedGap,
  DisruptionSimulationRequest,
  DisruptionSimulationResult,
  FullGraphDataset,
  GenerationDiffItem,
  GenerationDiffResult,
  ImpactSeverity,
  ProductGeneration,
  ProductLine,
  SubstituteCandidate,
  SupplyEdge,
  TierResult,
} from '../shared/types.ts';

interface LookupMaps {
  industryById: Map<string, { id: string; name: string; parent_industry_id: string | null }>;
  categoryById: Map<string, ComponentCategory>;
  companyById: Map<string, Company>;
  lineById: Map<string, ProductLine>;
  genById: Map<string, ProductGeneration>;
  genToCompanyId: Map<string, string>;
  genToCategoryId: Map<string, string>;
}

function buildLookups(dataset: FullGraphDataset): LookupMaps {
  const industryById = new Map(dataset.industries.map((i) => [i.id, i]));
  const categoryById = new Map(dataset.component_categories.map((c) => [c.id, c]));
  const companyById = new Map(dataset.companies.map((c) => [c.id, c]));
  const lineById = new Map(dataset.product_lines.map((l) => [l.id, l]));
  const genById = new Map(dataset.product_generations.map((g) => [g.id, g]));
  const genToCompanyId = new Map<string, string>();
  const genToCategoryId = new Map<string, string>();

  for (const gen of dataset.product_generations) {
    const line = lineById.get(gen.product_line_id);
    if (line) {
      genToCompanyId.set(gen.id, line.company_id);
      genToCategoryId.set(gen.id, line.component_category_id);
    }
  }

  return {
    industryById,
    categoryById,
    companyById,
    lineById,
    genById,
    genToCompanyId,
    genToCategoryId,
  };
}

/**
 * Dynamically computes relative upstream Tiers (-1 = Tier 1, -2 = Tier 2...)
 * and downstream levels (+1, +2...) starting from any selected product generation or company.
 */
export function computeDynamicTiers(
  dataset: FullGraphDataset,
  targetType: 'generation' | 'company',
  targetId: string,
  includeInactive = false,
): TierResult {
  const lookups = buildLookups(dataset);

  const validStatuses = includeInactive
    ? new Set(['active', 'backup', 'qualification', 'disrupted', 'replaced', 'ended'])
    : new Set(['active', 'backup', 'qualification', 'disrupted']);

  const outgoing = new Map<string, string[]>();
  const incoming = new Map<string, string[]>();

  for (const edge of dataset.supply_edges) {
    if (!validStatuses.has(edge.status)) continue;
    const outList = outgoing.get(edge.from_product_gen_id) ?? [];
    outList.push(edge.to_product_gen_id);
    outgoing.set(edge.from_product_gen_id, outList);

    const inList = incoming.get(edge.to_product_gen_id) ?? [];
    inList.push(edge.from_product_gen_id);
    incoming.set(edge.to_product_gen_id, inList);
  }

  const seedGenIds: string[] = [];
  if (targetType === 'generation') {
    if (lookups.genById.has(targetId)) seedGenIds.push(targetId);
  } else {
    for (const gen of dataset.product_generations) {
      if (lookups.genToCompanyId.get(gen.id) === targetId) {
        seedGenIds.push(gen.id);
      }
    }
  }

  const generationTiers: Record<string, number> = {};
  for (const id of seedGenIds) generationTiers[id] = 0;

  // Upstream BFS -> negative tiers (-1 = Tier 1 upstream, -2 = Tier 2 upstream...)
  const upQueue: Array<{ id: string; depth: number }> = seedGenIds.map((id) => ({ id, depth: 0 }));
  const upVisited = new Set(seedGenIds);
  while (upQueue.length > 0) {
    const current = upQueue.shift()!;
    const parents = incoming.get(current.id) ?? [];
    for (const parentId of parents) {
      if (upVisited.has(parentId)) continue;
      upVisited.add(parentId);
      const nextDepth = current.depth - 1;
      generationTiers[parentId] = nextDepth;
      upQueue.push({ id: parentId, depth: nextDepth });
    }
  }

  // Downstream BFS -> positive levels (+1, +2...)
  const downQueue: Array<{ id: string; depth: number }> = seedGenIds.map((id) => ({ id, depth: 0 }));
  const downVisited = new Set(seedGenIds);
  while (downQueue.length > 0) {
    const current = downQueue.shift()!;
    const children = outgoing.get(current.id) ?? [];
    for (const childId of children) {
      if (downVisited.has(childId)) continue;
      downVisited.add(childId);
      const nextDepth = current.depth + 1;
      if (generationTiers[childId] === undefined) {
        generationTiers[childId] = nextDepth;
      }
      downQueue.push({ id: childId, depth: nextDepth });
    }
  }

  // Roll up closest tier to company level
  const companyTiers: Record<string, number> = {};
  for (const [genId, tier] of Object.entries(generationTiers)) {
    const companyId = lookups.genToCompanyId.get(genId);
    if (!companyId) continue;
    const prev = companyTiers[companyId];
    if (prev === undefined || Math.abs(tier) < Math.abs(prev)) {
      companyTiers[companyId] = tier;
    }
  }

  const upstreamCounts: Record<number, number> = {};
  const downstreamCounts: Record<number, number> = {};
  for (const tier of Object.values(generationTiers)) {
    if (tier < 0) {
      const absTier = Math.abs(tier);
      upstreamCounts[absTier] = (upstreamCounts[absTier] ?? 0) + 1;
    } else if (tier > 0) {
      downstreamCounts[tier] = (downstreamCounts[tier] ?? 0) + 1;
    }
  }

  return {
    targetType,
    targetId,
    generationTiers,
    companyTiers,
    upstreamCounts,
    downstreamCounts,
  };
}

const SEVERITY_RANK: Record<ImpactSeverity, number> = {
  critical: 4,
  high: 3,
  moderate: 2,
  cascading: 1,
};

function maxSeverity(a: ImpactSeverity | undefined, b: ImpactSeverity): ImpactSeverity {
  if (!a) return b;
  return SEVERITY_RANK[b] > SEVERITY_RANK[a] ? b : a;
}

/**
 * Simulates supply disruptions (financial crisis, force majeure, or edge failure)
 * and ranks replacement suppliers across 3 tiers:
 *   1. existing_backup: already qualified/secondary supplier on this customer product generation
 *   2. same_spec: healthy competitor in the same component_category + identical spec_grade
 *   3. same_category: healthy competitor in the same component_category (different spec_grade)
 */
export function simulateDisruption(
  dataset: FullGraphDataset,
  req: DisruptionSimulationRequest,
): DisruptionSimulationResult {
  const lookups = buildLookups(dataset);
  const includeReal = req.includeRealDisruptions ?? true;

  const disruptedCompanySet = new Set(req.disruptedCompanyIds);
  const disruptedGenSet = new Set(req.disruptedProductGenIds);
  const disruptedEdgeSet = new Set(req.disruptedEdgeIds);

  if (includeReal) {
    for (const company of dataset.companies) {
      if (company.health_status === 'disrupted' || company.health_status === 'bankrupt') {
        disruptedCompanySet.add(company.id);
      }
    }
    for (const gen of dataset.product_generations) {
      if (gen.lifecycle_status === 'disrupted') {
        disruptedGenSet.add(gen.id);
      }
    }
    for (const edge of dataset.supply_edges) {
      if (edge.status === 'disrupted') {
        disruptedEdgeSet.add(edge.id);
      }
    }
  }

  // Expand disrupted companies -> all their product generations
  for (const gen of dataset.product_generations) {
    const cid = lookups.genToCompanyId.get(gen.id);
    if (cid && disruptedCompanySet.has(cid)) {
      disruptedGenSet.add(gen.id);
    }
  }

  const operationalStatuses = new Set(['active', 'backup', 'qualification', 'disrupted']);

  // Index edges by customer generation and by supplier generation
  const incomingByCustomer = new Map<string, SupplyEdge[]>();
  const outgoingBySupplier = new Map<string, SupplyEdge[]>();
  for (const edge of dataset.supply_edges) {
    if (!operationalStatuses.has(edge.status)) continue;
    const inList = incomingByCustomer.get(edge.to_product_gen_id) ?? [];
    inList.push(edge);
    incomingByCustomer.set(edge.to_product_gen_id, inList);

    const outList = outgoingBySupplier.get(edge.from_product_gen_id) ?? [];
    outList.push(edge);
    outgoingBySupplier.set(edge.from_product_gen_id, outList);
  }

  // Group direct lost edges by (customerProductGenId, componentCategoryId)
  const gapKeyMap = new Map<
    string,
    {
      customerProductGenId: string;
      componentCategoryId: string;
      lostEdges: SupplyEdge[];
    }
  >();

  const affectedEdgeIdSet = new Set<string>();

  for (const edge of dataset.supply_edges) {
    if (!operationalStatuses.has(edge.status)) continue;
    const isEdgeDirectlyDisrupted =
      disruptedEdgeSet.has(edge.id) || disruptedGenSet.has(edge.from_product_gen_id);
    if (!isEdgeDirectlyDisrupted) continue;

    // Ignore historical replaced/ended edges
    if (edge.status === 'replaced' || edge.status === 'ended') continue;

    affectedEdgeIdSet.add(edge.id);
    const categoryId = lookups.genToCategoryId.get(edge.from_product_gen_id);
    if (!categoryId) continue;

    const key = `${edge.to_product_gen_id}::${categoryId}`;
    const bucket = gapKeyMap.get(key) ?? {
      customerProductGenId: edge.to_product_gen_id,
      componentCategoryId: categoryId,
      lostEdges: [],
    };
    bucket.lostEdges.push(edge);
    gapKeyMap.set(key, bucket);
  }

  const affectedGenerationSeverity: Record<string, ImpactSeverity> = {};
  const gaps: DisruptedGap[] = [];

  for (const bucket of gapKeyMap.values()) {
    const customerGen = lookups.genById.get(bucket.customerProductGenId);
    const customerCompanyId = lookups.genToCompanyId.get(bucket.customerProductGenId);
    const customerCompany = customerCompanyId ? lookups.companyById.get(customerCompanyId) : undefined;
    const category = lookups.categoryById.get(bucket.componentCategoryId);
    if (!customerGen || !customerCompany || !category) continue;

    // Check remaining healthy suppliers for this customer & component category
    const allIncomingForCustomer = incomingByCustomer.get(bucket.customerProductGenId) ?? [];
    const survivingSameCategoryEdges = allIncomingForCustomer.filter((e) => {
      if (e.status === 'disrupted' || e.status === 'replaced' || e.status === 'ended') return false;
      if (disruptedEdgeSet.has(e.id) || disruptedGenSet.has(e.from_product_gen_id)) return false;
      return lookups.genToCategoryId.get(e.from_product_gen_id) === bucket.componentCategoryId;
    });

    const lostSharePctTotal = bucket.lostEdges.reduce((acc, e) => acc + (e.share_pct ?? 0), 0);
    const hasSole = bucket.lostEdges.some((e) => e.supply_role === 'sole');
    const hasPrimary = bucket.lostEdges.some((e) => e.supply_role === 'primary');
    const hasCriticalSwitch = bucket.lostEdges.some((e) => e.switching_difficulty === 'critical');
    const maxQualMonths = Math.max(
      0,
      ...bucket.lostEdges.map((e) => e.qualification_months ?? 0),
    );

    let severity: ImpactSeverity = 'moderate';
    if (
      hasSole ||
      hasCriticalSwitch ||
      (survivingSameCategoryEdges.length === 0 && (lostSharePctTotal >= 50 || hasPrimary))
    ) {
      severity = 'critical';
    } else if (hasPrimary || lostSharePctTotal >= 30 || maxQualMonths >= 6) {
      severity = 'high';
    }

    affectedGenerationSeverity[bucket.customerProductGenId] = maxSeverity(
      affectedGenerationSeverity[bucket.customerProductGenId],
      severity,
    );

    // Determine required spec grade from the lost supplier product generations
    const lostSpecs = new Set(
      bucket.lostEdges
        .map((e) => lookups.genById.get(e.from_product_gen_id)?.spec_grade?.trim() ?? '')
        .filter(Boolean),
    );
    const requiredSpecGrade = Array.from(lostSpecs).join(' / ');

    // Rank substitute candidates
    const substitutes: SubstituteCandidate[] = [];
    const seenSubGenIds = new Set<string>();

    // Tier 1: Existing healthy backup / secondary suppliers already linked to this customer gen
    for (const edge of survivingSameCategoryEdges) {
      const subGen = lookups.genById.get(edge.from_product_gen_id);
      const subLine = subGen ? lookups.lineById.get(subGen.product_line_id) : undefined;
      const subCompany = subLine ? lookups.companyById.get(subLine.company_id) : undefined;
      if (!subGen || !subLine || !subCompany) continue;
      seenSubGenIds.add(subGen.id);
      substitutes.push({
        productGenId: subGen.id,
        generationName: subGen.generation_name,
        productLineName: subLine.name,
        companyId: subCompany.id,
        companyName: subCompany.name,
        ticker: subCompany.ticker,
        specGrade: subGen.spec_grade,
        lifecycleStatus: subGen.lifecycle_status,
        matchTier: 'existing_backup',
        existingEdgeStatus: edge.status,
        existingSupplyRole: edge.supply_role,
        existingSharePct: edge.share_pct,
      });
    }

    // Tier 2 & 3: Other healthy product generations in the same component_category
    const lostSupplierCompanyIds = new Set(
      bucket.lostEdges
        .map((e) => lookups.genToCompanyId.get(e.from_product_gen_id))
        .filter((x): x is string => Boolean(x)),
    );

    for (const gen of dataset.product_generations) {
      if (seenSubGenIds.has(gen.id)) continue;
      if (disruptedGenSet.has(gen.id)) continue;
      if (gen.lifecycle_status === 'eol' || gen.lifecycle_status === 'disrupted') continue;

      const line = lookups.lineById.get(gen.product_line_id);
      if (!line || line.component_category_id !== bucket.componentCategoryId) continue;

      // Skip the disrupted company itself or the customer company itself
      if (lostSupplierCompanyIds.has(line.company_id) || line.company_id === customerCompany.id) {
        continue;
      }

      const comp = lookups.companyById.get(line.company_id);
      if (!comp || disruptedCompanySet.has(comp.id)) continue;

      const exactSpecMatch =
        requiredSpecGrade.length > 0 &&
        gen.spec_grade.trim().length > 0 &&
        lostSpecs.has(gen.spec_grade.trim());

      substitutes.push({
        productGenId: gen.id,
        generationName: gen.generation_name,
        productLineName: line.name,
        companyId: comp.id,
        companyName: comp.name,
        ticker: comp.ticker,
        specGrade: gen.spec_grade,
        lifecycleStatus: gen.lifecycle_status,
        matchTier: exactSpecMatch ? 'same_spec' : 'same_category',
      });
    }

    const tierOrder = { existing_backup: 0, same_spec: 1, same_category: 2 };
    substitutes.sort((a, b) => {
      const diff = tierOrder[a.matchTier] - tierOrder[b.matchTier];
      if (diff !== 0) return diff;
      return a.companyName.localeCompare(b.companyName, 'zh-Hant');
    });

    // Keep highest-priority matching generation per company so the list stays crisp
    const dedupedSubstitutes: SubstituteCandidate[] = [];
    const seenCompanies = new Set<string>();
    for (const sub of substitutes) {
      if (seenCompanies.has(sub.companyId)) continue;
      seenCompanies.add(sub.companyId);
      dedupedSubstitutes.push(sub);
    }

    gaps.push({
      customerProductGenId: customerGen.id,
      customerGenerationName: customerGen.generation_name,
      customerCompanyId: customerCompany.id,
      customerCompanyName: customerCompany.name,
      componentCategoryId: category.id,
      componentCategoryName: category.name,
      requiredSpecGrade,
      lostEdges: bucket.lostEdges.map((e) => {
        const supGen = lookups.genById.get(e.from_product_gen_id);
        const supCid = lookups.genToCompanyId.get(e.from_product_gen_id) ?? '';
        const supComp = lookups.companyById.get(supCid);
        return {
          edgeId: e.id,
          supplierCompanyId: supCid,
          supplierCompanyName: supComp?.name ?? supCid,
          supplierProductGenId: e.from_product_gen_id,
          supplierGenerationName: supGen?.generation_name ?? e.from_product_gen_id,
          supplyRole: e.supply_role,
          sharePct: e.share_pct,
          switchingDifficulty: e.switching_difficulty,
          qualificationMonths: e.qualification_months,
          reason:
            e.status_reason ||
            supComp?.status_reason ||
            '模擬突發斷鏈（財務／不可抗力因素）',
        };
      }),
      lostSharePctTotal,
      severity,
      substitutes: dedupedSubstitutes,
    });
  }

  // Cascade downstream from critical & high affected generations
  const cascadeQueue: string[] = Object.entries(affectedGenerationSeverity)
    .filter(([, sev]) => sev === 'critical' || sev === 'high')
    .map(([genId]) => genId);
  const cascadedVisited = new Set<string>([...disruptedGenSet, ...cascadeQueue]);

  while (cascadeQueue.length > 0) {
    const currGenId = cascadeQueue.shift()!;
    const outEdges = outgoingBySupplier.get(currGenId) ?? [];
    for (const edge of outEdges) {
      if (edge.status !== 'active' && edge.status !== 'backup') continue;
      affectedEdgeIdSet.add(edge.id);
      const nextGenId = edge.to_product_gen_id;
      affectedGenerationSeverity[nextGenId] = maxSeverity(
        affectedGenerationSeverity[nextGenId],
        'cascading',
      );
      if (!cascadedVisited.has(nextGenId)) {
        cascadedVisited.add(nextGenId);
        cascadeQueue.push(nextGenId);
      }
    }
  }

  // Aggregate company severity & affected industries
  const affectedCompanySeverity: Record<string, ImpactSeverity> = {};
  const affectedIndustryNames = new Set<string>();

  for (const [genId, sev] of Object.entries(affectedGenerationSeverity)) {
    const cid = lookups.genToCompanyId.get(genId);
    if (!cid) continue;
    affectedCompanySeverity[cid] = maxSeverity(affectedCompanySeverity[cid], sev);
    const comp = lookups.companyById.get(cid);
    if (comp) {
      const ind = lookups.industryById.get(comp.primary_industry_id);
      if (ind) affectedIndustryNames.add(ind.name);
    }
  }

  gaps.sort((a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity]);

  let criticalCount = 0;
  let highCount = 0;
  let moderateCount = 0;
  let cascadingCount = 0;
  for (const sev of Object.values(affectedGenerationSeverity)) {
    if (sev === 'critical') criticalCount++;
    else if (sev === 'high') highCount++;
    else if (sev === 'moderate') moderateCount++;
    else cascadingCount++;
  }

  return {
    originCompanyIds: Array.from(disruptedCompanySet),
    originProductGenIds: Array.from(disruptedGenSet),
    originEdgeIds: Array.from(disruptedEdgeSet),
    affectedGenerationSeverity,
    affectedCompanySeverity,
    affectedEdgeIds: Array.from(affectedEdgeIdSet),
    gaps,
    summary: {
      criticalCount,
      highCount,
      moderateCount,
      cascadingCount,
      affectedIndustries: Array.from(affectedIndustryNames),
    },
  };
}

/**
 * Compares upstream supplier rosters between two generations (e.g. Gen N vs Gen N+1).
 */
export function computeGenerationDiff(
  dataset: FullGraphDataset,
  fromGenId: string,
  toGenId: string,
): GenerationDiffResult | null {
  const lookups = buildLookups(dataset);
  const fromGen = lookups.genById.get(fromGenId);
  const toGen = lookups.genById.get(toGenId);
  if (!fromGen || !toGen) return null;

  const companyId = lookups.genToCompanyId.get(toGenId) ?? lookups.genToCompanyId.get(fromGenId) ?? '';
  const companyName = lookups.companyById.get(companyId)?.name ?? '';

  const fromEdges = dataset.supply_edges.filter((e) => e.to_product_gen_id === fromGenId);
  const toEdges = dataset.supply_edges.filter((e) => e.to_product_gen_id === toGenId);

  // Pair by (componentCategoryId, supplierCompanyId)
  const pairMap = new Map<
    string,
    {
      componentCategoryId: string;
      supplierCompanyId: string;
      fromEdge?: SupplyEdge;
      toEdge?: SupplyEdge;
    }
  >();

  for (const e of fromEdges) {
    const catId = lookups.genToCategoryId.get(e.from_product_gen_id);
    const supCid = lookups.genToCompanyId.get(e.from_product_gen_id);
    if (!catId || !supCid) continue;
    const key = `${catId}::${supCid}`;
    const entry = pairMap.get(key) ?? { componentCategoryId: catId, supplierCompanyId: supCid };
    entry.fromEdge = e;
    pairMap.set(key, entry);
  }

  for (const e of toEdges) {
    const catId = lookups.genToCategoryId.get(e.from_product_gen_id);
    const supCid = lookups.genToCompanyId.get(e.from_product_gen_id);
    if (!catId || !supCid) continue;
    const key = `${catId}::${supCid}`;
    const entry = pairMap.get(key) ?? { componentCategoryId: catId, supplierCompanyId: supCid };
    entry.toEdge = e;
    pairMap.set(key, entry);
  }

  const items: GenerationDiffItem[] = [];
  for (const entry of pairMap.values()) {
    const cat = lookups.categoryById.get(entry.componentCategoryId);
    const supComp = lookups.companyById.get(entry.supplierCompanyId);
    if (!cat || !supComp) continue;

    const fromSupGen = entry.fromEdge
      ? lookups.genById.get(entry.fromEdge.from_product_gen_id)
      : undefined;
    const toSupGen = entry.toEdge
      ? lookups.genById.get(entry.toEdge.from_product_gen_id)
      : undefined;

    let changeType: GenerationDiffItem['changeType'] = 'retained';
    if (!entry.fromEdge && entry.toEdge) {
      changeType = entry.toEdge.status === 'disrupted' ? 'disrupted' : 'added';
    } else if (entry.fromEdge && !entry.toEdge) {
      changeType = 'removed';
    } else if (entry.toEdge?.status === 'disrupted') {
      changeType = 'disrupted';
    } else if (
      entry.fromEdge &&
      entry.toEdge &&
      (entry.fromEdge.from_product_gen_id !== entry.toEdge.from_product_gen_id ||
        entry.fromEdge.share_pct !== entry.toEdge.share_pct ||
        entry.fromEdge.supply_role !== entry.toEdge.supply_role)
    ) {
      changeType = 'upgraded';
    }

    items.push({
      componentCategoryId: cat.id,
      componentCategoryName: cat.name,
      supplierCompanyId: supComp.id,
      supplierCompanyName: supComp.name,
      supplierTicker: supComp.ticker,
      changeType,
      fromEdge:
        entry.fromEdge && fromSupGen
          ? {
              edgeId: entry.fromEdge.id,
              generationName: fromSupGen.generation_name,
              specGrade: fromSupGen.spec_grade,
              supplyRole: entry.fromEdge.supply_role,
              sharePct: entry.fromEdge.share_pct,
              status: entry.fromEdge.status,
            }
          : undefined,
      toEdge:
        entry.toEdge && toSupGen
          ? {
              edgeId: entry.toEdge.id,
              generationName: toSupGen.generation_name,
              specGrade: toSupGen.spec_grade,
              supplyRole: entry.toEdge.supply_role,
              sharePct: entry.toEdge.share_pct,
              status: entry.toEdge.status,
            }
          : undefined,
    });
  }

  items.sort((a, b) => a.componentCategoryName.localeCompare(b.componentCategoryName, 'zh-Hant'));

  return {
    fromGenId,
    fromGenName: fromGen.generation_name,
    toGenId,
    toGenName: toGen.generation_name,
    companyName,
    items,
  };
}
