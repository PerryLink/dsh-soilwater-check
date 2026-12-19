import { describe, it, expect } from 'vitest';
import {
  evaluateSoilWater,
  checkRuleFreshness,
  SOILWATER_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-soilwater-check v2 compliance module', () => {
  it('passes compliant soil and water conservation metrics', () => {
    const res = evaluateSoilWater(
      {
        approvedDisturbedAreaHa: 12.5,
        actualDisturbedAreaHa: 11.8,
        spoilGroundCompliant: true,
        monitoringReportUpToDate: true,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('flags exceeded disturbed area and non-compliant spoil ground', () => {
    const res = evaluateSoilWater(
      {
        approvedDisturbedAreaHa: 10.0,
        actualDisturbedAreaHa: 14.2,
        spoilGroundCompliant: false,
        monitoringReportUpToDate: false,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.filter((f) => f.severity === 'error')).toHaveLength(2);
    expect(res.findings.some((f) => f.severity === 'warning')).toBe(true);
  });

  it('flags stale medium-volatility rules beyond 180 days', () => {
    const warnings = checkRuleFreshness(SOILWATER_RULES, new Date('2027-07-01T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('180');
  });
});
