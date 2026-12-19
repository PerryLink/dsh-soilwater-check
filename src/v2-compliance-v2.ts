export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface SoilWaterPayload {
  approvedDisturbedAreaHa?: number;
  actualDisturbedAreaHa?: number;
  spoilGroundCompliant?: boolean;
  monitoringReportUpToDate?: boolean;
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-soilwater-check';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: boolean;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const SOILWATER_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'SWC-001',
    title: '扰动土地面积不超批复范围校验',
    severity: 'error',
    volatility: 'medium',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-10-15',
  },
  {
    ruleId: 'SWC-002',
    title: '弃渣场选址合规与水土保持监测季报时效校验',
    severity: 'error',
    volatility: 'medium',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-10-15',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluateSoilWater(
  payload: SoilWaterPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];

  if (
    payload.approvedDisturbedAreaHa !== undefined &&
    payload.actualDisturbedAreaHa !== undefined &&
    payload.actualDisturbedAreaHa > payload.approvedDisturbedAreaHa
  ) {
    findings.push({
      ruleId: 'SWC-001',
      title: '扰动土地面积不超批复范围校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'actualDisturbedAreaHa',
      message: `实际扰动面积 ${payload.actualDisturbedAreaHa} ha 超过批复范围 ${payload.approvedDisturbedAreaHa} ha，须办理水保方案变更审批。`,
    });
  }

  if (payload.spoilGroundCompliant === false) {
    findings.push({
      ruleId: 'SWC-002',
      title: '弃渣场选址合规与水土保持监测季报时效校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'spoilGroundCompliant',
      message: '弃渣场未落实“先拦后弃”或存在违规选址风险。',
    });
  }

  if (payload.monitoringReportUpToDate === false) {
    findings.push({
      ruleId: 'SWC-002',
      title: '弃渣场选址合规与水土保持监测季报时效校验',
      severity: 'warning',
      source: 'deterministic_rule',
      field: 'monitoringReportUpToDate',
      message: '水土保持监测季报尚未按期报送。',
    });
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-soilwater-check',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: false,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(SOILWATER_RULES, now),
    findings,
    disclaimer: '本结果仅为水土保持方案执行预检参考，不替代水行政主管部门设施自主验收或核查结论。',
  };
}
