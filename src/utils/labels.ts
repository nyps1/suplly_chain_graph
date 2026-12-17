import type {
  CompanyHealthStatus,
  ConfidenceLevel,
  ImpactSeverity,
  LifecycleStatus,
  StageHint,
  SupplyEdgeStatus,
  SupplyRole,
  SwitchingDifficulty,
} from '../../shared/types';

export const HEALTH_LABELS: Record<CompanyHealthStatus, string> = {
  normal: '營運正常',
  warning: '風險預警',
  disrupted: '停工／斷鏈',
  bankrupt: '財務危機停擺',
};

export const LIFECYCLE_LABELS: Record<LifecycleStatus, string> = {
  rd: '研發中',
  qualification: '認證中',
  ramp: '量產爬坡',
  mass_production: '量產中',
  eol: '停產退場',
  disrupted: '異常斷鏈',
};

export const EDGE_STATUS_LABELS: Record<SupplyEdgeStatus, string> = {
  active: '正常供貨',
  qualification: '驗證認證中',
  backup: '備援待命',
  disrupted: '斷鏈停供',
  replaced: '已遭取代',
  ended: '世代結束',
};

export const ROLE_LABELS: Record<SupplyRole, string> = {
  sole: '獨供',
  primary: '一供主力',
  secondary: '二供',
  backup: '備援',
};

export const DIFFICULTY_LABELS: Record<SwitchingDifficulty, string> = {
  low: '低（易轉單）',
  medium: '中',
  high: '高（門檻高）',
  critical: '極高（近乎不可替代）',
};

export const CONFIDENCE_LABELS: Record<ConfidenceLevel, string> = {
  confirmed: '已證實',
  likely: '高機率',
  rumor: '市場傳聞',
};

export const STAGE_LABELS: Record<StageHint, string> = {
  material: '原物料／上游基礎',
  equipment: '設備／製程工具',
  component: '關鍵零組件／晶片',
  module: '模組／次系統',
  system: '整機系統',
  end_product: '終端產品／整機櫃',
};

export const SEVERITY_LABELS: Record<ImpactSeverity, string> = {
  critical: '致命停擺',
  high: '重大瓶頸',
  moderate: '可轉單緩衝',
  cascading: '下游連帶波及',
};

export function formatTierBadge(tier: number): string {
  if (tier === 0) return '焦點目標';
  if (tier < 0) return `上游 Tier ${Math.abs(tier)}`;
  return `下游 +${tier}`;
}
