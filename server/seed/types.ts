import type {
  CompanyHealthStatus,
  ConfidenceLevel,
  LifecycleStatus,
  MarketCode,
  StageHint,
  SupplyEdgeStatus,
  SupplyRole,
  SwitchingDifficulty,
} from '../../shared/types.ts';

export interface SeedIndustry {
  id: string;
  name: string;
  parent: string | null;
  color: string;
  desc: string;
  order: number;
}

export interface SeedCategory {
  id: string;
  name: string;
  stage: StageHint;
  desc: string;
}

export interface SeedCompany {
  id: string;
  name: string;
  ticker: string;
  market?: MarketCode;
  primary: string;
  secondary?: string[];
  health?: CompanyHealthStatus;
  reason?: string;
  fin: string;
  notes?: string;
}

export interface SeedProductLine {
  id: string;
  company: string;
  cat: string;
  name: string;
  rev?: string;
  notes?: string;
}

export interface SeedGen {
  id: string;
  line: string;
  name: string;
  order?: number;
  prev?: string | null;
  spec: string;
  tags?: string[];
  lifecycle?: LifecycleStatus;
  release?: string;
  notes?: string;
}

export interface SeedEdge {
  id: string;
  from: string;
  to: string;
  status?: SupplyEdgeStatus;
  role?: SupplyRole;
  share?: number | null;
  diff?: SwitchingDifficulty;
  qual?: number | null;
  effFrom?: string;
  effTo?: string;
  reason?: string;
  conf?: ConfidenceLevel;
  source?: string;
  notes?: string;
}

export interface SeedBundle {
  industries: SeedIndustry[];
  categories: SeedCategory[];
  companies: SeedCompany[];
  lines: SeedProductLine[];
  gens: SeedGen[];
  edges: SeedEdge[];
}
