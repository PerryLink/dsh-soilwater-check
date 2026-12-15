import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial, runCheck } from '../src/model.ts'

const root = new URL('../', import.meta.url)
const ruleset = loadRuleset(readFileSync(new URL('rules/soilwater-check.yaml', root), 'utf8'))
const options = { plugin: 'dsh-soilwater-check', checkedAt: '2026-12-14T00:00:00.000Z', disabledRules: [], onlyRules: ['SW-006'] }
function issues(material: unknown) {
  const report = runCheck(parseMaterial(JSON.stringify(material), 'inline'), ruleset, options)
  return report.issues.filter((issue) => issue.ruleId === 'SW-006')
}

describe('SW-006 composite sample number uniqueness', () => {
  it('allows one sample number across different monitoring parameters', () => {
    const material = {
      rows: [
        { 点位名称: '井1', 监测项目: '砷', 监测结果: '1', 样品编号: 'TR-1' },
        { 点位名称: '井1', 监测项目: '铅', 监测结果: '2', 样品编号: 'TR-1' },
      ],
    }
    expect(issues(material)).toHaveLength(0)
  })
  it('reports the same sample number for the same parameter', () => {
    const material = {
      rows: [
        { 点位名称: '井1', 监测项目: '砷', 监测结果: '1', 样品编号: 'TR-1' },
        { 点位名称: '井2', 监测项目: '砷', 监测结果: '2', 样品编号: 'TR-1' },
      ],
    }
    expect(issues(material)).toHaveLength(1)
  })
})
