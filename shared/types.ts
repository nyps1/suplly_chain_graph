export type StageHint =
  | 'material'
  | 'equipment'
  | 'component'
  | 'module'
  | 'system'
  | 'end_product';

export type MarketCode = 'TW' | 'US' | 'JP' | 'KR' | 'CN' | 'EU' | 'PRIVATE' | '';

export type CompanyHealthStatus = 'normal' | 'warning' | 'disrupted' | 'bankrupt';

export type LifecycleStatus =
  | 'rd'
  | 'qualification'
  | 'ramp'
  | 'mass_production'
  | 'eol'
  | 'disrupted';

export type SupplyEdgeStatus =
  | 'active'
  | 'qualification'
  | 'backup'
  | 'disrupted'
  | 'replaced'
  | 'ended';

export type SupplyRole = 'sole' | 'primary' | 'secondary' | 'backup';

export type SwitchingDifficulty = 'low' | 'medium' | 'high' | 'critical';

export type ConfidenceLevel = 'confirmed' | 'likely' | 'rumor';

export interface Industry {
  id: string;
  name: string;
  parent_industry_id: string | null;
  color: string;
  description: string;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface ComponentCategory {
  id: string;
  name: string;
  stage_hint: StageHint;
  description: string;
  created_at?: string;
}

export interface Company {
  id: string;
  name: string;
  ticker: string;
  market: MarketCode;
  primary_industry_id: string;
  secondary_industry_ids: string[];
  health_status: CompanyHealthStatus;
  status_reason: string;
  status_updated_at: string;
  financial_summary: string;
  notes_md: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProductLine {
  id: string;
  company_id: string;
  component_category_id: string;
  name: string;
  revenue_share_note: string;
  notes_md: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProductGeneration {
  id: string;
  product_line_id: string;
  generation_name: string;
  generation_order: number;
  prev_generation_id: string | null;
  spec_grade: string;
  spec_tags: string[];
  lifecycle_status: LifecycleStatus;
  release_period: string;
  notes_md: string;
  created_at?: string;
  updated_at?: string;
}

export interface SupplyEdge {
  id: string;
  from_product_gen_id: string;
  to_product_gen_id: string;
  status: SupplyEdgeStatus;
  supply_role: SupplyRole;
  share_pct: number | null;
  switching_difficulty: SwitchingDifficulty;
  qualification_months: number | null;
  effective_from: string;
  effective_to: string;
  status_reason: string;
  confidence: ConfidenceLevel;
  source_url: string;
  source_note: string;
  notes: string;
  created_at?: string;
  updated_at?: string;
}

export interface FullGraphDataset {
  industries: Industry[];
  component_categories: ComponentCategory[];
  companies: Company[];
  product_lines: ProductLine[];
  product_generations: ProductGeneration[];
  supply_edges: SupplyEdge[];
}

export interface TierResult {
  targetType: 'generation' | 'company';
  targetId: string;
  /** generationId -> negative integer (-1 = Tier 1 upstream, -2 = Tier 2...) or positive integer (+1 = direct downstream) or 0 = target */
  generationTiers: Record<string, number>;
  /** companyId -> closest tier relative to target */
  companyTiers: Record<string, number>;
  upstreamCounts: Record<number, number>;
  downstreamCounts: Record<number, number>;
}

export type ImpactSeverity = 'critical' | 'high' | 'moderate' | 'cascading';

export interface SubstituteCandidate {
  productGenId: string;
  generationName: string;
  productLineName: string;
  companyId: string;
  companyName: string;
  ticker: string;
  specGrade: string;
  lifecycleStatus: LifecycleStatus;
  matchTier: 'existing_backup' | 'same_spec' | 'same_category';
  existingEdgeStatus?: SupplyEdgeStatus;
  existingSupplyRole?: SupplyRole;
  existingSharePct?: number | null;
}

export interface DisruptedGap {
  customerProductGenId: string;
  customerGenerationName: string;
  customerCompanyId: string;
  customerCompanyName: string;
  componentCategoryId: string;
  componentCategoryName: string;
  requiredSpecGrade: string;
  lostEdges: Array<{
    edgeId: string;
    supplierCompanyId: string;
    supplierCompanyName: string;
    supplierProductGenId: string;
    supplierGenerationName: string;
    supplyRole: SupplyRole;
    sharePct: number | null;
    switchingDifficulty: SwitchingDifficulty;
    qualificationMonths: number | null;
    reason: string;
  }>;
  lostSharePctTotal: number;
  severity: ImpactSeverity;
  substitutes: SubstituteCandidate[];
}

export interface DisruptionSimulationRequest {
  disruptedCompanyIds: string[];
  disruptedProductGenIds: string[];
  disruptedEdgeIds: string[];
  includeRealDisruptions?: boolean;
}

export interface DisruptionSimulationResult {
  originCompanyIds: string[];
  originProductGenIds: string[];
  originEdgeIds: string[];
  affectedGenerationSeverity: Record<string, ImpactSeverity>;
  affectedCompanySeverity: Record<string, ImpactSeverity>;
  affectedEdgeIds: string[];
  gaps: DisruptedGap[];
  summary: {
    criticalCount: number;
    highCount: number;
    moderateCount: number;
    cascadingCount: number;
    affectedIndustries: string[];
  };
}

export interface GenerationDiffItem {
  componentCategoryId: string;
  componentCategoryName: string;
  supplierCompanyId: string;
  supplierCompanyName: string;
  supplierTicker: string;
  changeType: 'added' | 'removed' | 'upgraded' | 'retained' | 'disrupted';
  fromEdge?: {
    edgeId: string;
    generationName: string;
    specGrade: string;
    supplyRole: SupplyRole;
    sharePct: number | null;
    status: SupplyEdgeStatus;
  };
  toEdge?: {
    edgeId: string;
    generationName: string;
    specGrade: string;
    supplyRole: SupplyRole;
    sharePct: number | null;
    status: SupplyEdgeStatus;
  };
}

export interface GenerationDiffResult {
  fromGenId: string;
  fromGenName: string;
  toGenId: string;
  toGenName: string;
  companyName: string;
  items: GenerationDiffItem[];
}

export interface SavedAnalysis {
  id: string;
  ownerId: string;
  title: string;
  kind: 'disruption' | 'tier';
  targetType: '' | 'company' | 'generation';
  targetId: string;
  companyIds: string[];
  genIds: string[];
  filterIndustryId: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

