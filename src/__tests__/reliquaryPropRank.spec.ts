import { describe, expect, it } from 'vitest'

import type { RankLevel } from '../types'
import {
  buildAppendPropRows,
  buildMainPropRows,
  formatPropValue,
  getPropLabel,
  getRankMaxLevel,
  isPercentProp,
  normalizeRank,
  pickAvailableRank,
  pickRankLevel,
} from '../utils/reliquaryPropRank'

const hpMainValues = Array.from({ length: 21 }, (_, index) => 717 + index * 203)

function createRankLevel(rank: number, overrides: Partial<RankLevel> = {}): RankLevel {
  return {
    rankLevel: rank,
    mainProps: [
      { propType: 'FIGHT_PROP_HP', values: hpMainValues },
      { propType: 'FIGHT_PROP_HP_PERCENT', values: hpMainValues.map((value) => value / 10000) },
    ],
    appendProps: [{ propType: 'FIGHT_PROP_HP', values: [209.13, 239, 268.88, 298.75] }],
    ...overrides,
  }
}

describe('getPropLabel', () => {
  it('maps known prop types to short labels', () => {
    expect(getPropLabel('FIGHT_PROP_HP')).toBe('生命值')
    expect(getPropLabel('FIGHT_PROP_HP_PERCENT')).toBe('生命%')
    expect(getPropLabel('FIGHT_PROP_PHYSICAL_ADD_HURT')).toBe('物伤')
  })

  it('keeps unknown prop types and empty input unchanged', () => {
    expect(getPropLabel('FIGHT_PROP_UNKNOWN')).toBe('FIGHT_PROP_UNKNOWN')
    expect(getPropLabel(undefined)).toBe('')
  })
})

describe('isPercentProp', () => {
  it('distinguishes percent props from flat props', () => {
    expect(isPercentProp('FIGHT_PROP_HP_PERCENT')).toBe(true)
    expect(isPercentProp('FIGHT_PROP_CRITICAL')).toBe(true)
    expect(isPercentProp('FIGHT_PROP_HP')).toBe(false)
    expect(isPercentProp('FIGHT_PROP_ELEMENT_MASTERY')).toBe(false)
    expect(isPercentProp(undefined)).toBe(false)
  })
})

describe('normalizeRank and getRankMaxLevel', () => {
  it('clamps ranks into 1-5', () => {
    expect(normalizeRank(1)).toBe(1)
    expect(normalizeRank(0)).toBe(1)
    expect(normalizeRank(6)).toBe(5)
    expect(normalizeRank(2.6)).toBe(3)
    expect(normalizeRank(undefined)).toBe(5)
  })

  it('returns the in-game max level for each rank', () => {
    expect(getRankMaxLevel(1)).toBe(4)
    expect(getRankMaxLevel(2)).toBe(8)
    expect(getRankMaxLevel(3)).toBe(12)
    expect(getRankMaxLevel(4)).toBe(16)
    expect(getRankMaxLevel(5)).toBe(20)
    expect(getRankMaxLevel(undefined)).toBe(20)
  })
})

describe('formatPropValue', () => {
  it('rounds brief percent values to one decimal', () => {
    expect(formatPropValue('FIGHT_PROP_HP_PERCENT', 0.07, 'brief')).toBe('7.0%')
    expect(formatPropValue('FIGHT_PROP_HP_PERCENT', 0.0408, 'brief')).toBe('4.1%')
    expect(formatPropValue('FIGHT_PROP_CRITICAL', 0.047, 'brief')).toBe('4.7%')
  })

  it('rounds brief flat values to integers', () => {
    expect(formatPropValue('FIGHT_PROP_HP', 717, 'brief')).toBe('717')
    expect(formatPropValue('FIGHT_PROP_ELEMENT_MASTERY', 186.5, 'brief')).toBe('187')
  })

  it('drops trailing zeros in detailed mode while keeping one decimal', () => {
    expect(formatPropValue('FIGHT_PROP_HP_PERCENT', 0.07, 'detailed')).toBe('7.0%')
    expect(formatPropValue('FIGHT_PROP_HP_PERCENT', 0.0408, 'detailed')).toBe('4.08%')
    expect(formatPropValue('FIGHT_PROP_HP', 717, 'detailed')).toBe('717.0')
    expect(formatPropValue('FIGHT_PROP_ELEMENT_MASTERY', 186.5, 'detailed')).toBe('186.5')
    expect(formatPropValue('FIGHT_PROP_HP', 0, 'detailed')).toBe('0.0')
  })

  it('renders a dash for missing or invalid values', () => {
    expect(formatPropValue('FIGHT_PROP_HP', undefined, 'brief')).toBe('—')
    expect(formatPropValue('FIGHT_PROP_HP', Number.NaN, 'detailed')).toBe('—')
  })
})

describe('buildMainPropRows', () => {
  it('builds one row per prop and clips columns to the rank cap', () => {
    const rows = buildMainPropRows(createRankLevel(5), 'brief')

    expect(rows).toHaveLength(2)
    expect(rows[0]?.values).toHaveLength(21)
    expect(rows[0]?.values[0]).toBe('717')
    expect(rows[0]?.values[20]).toBe('4777')
  })

  it('limits one-star data to five columns even when the payload has more', () => {
    const rows = buildMainPropRows(createRankLevel(1), 'brief')

    expect(rows[0]?.values).toHaveLength(5)
    expect(rows[0]?.values[4]).toBe('1529')
  })

  it('fills missing levels with a dash', () => {
    const rankLevel: RankLevel = {
      rankLevel: 2,
      mainProps: [{ propType: 'FIGHT_PROP_HP', values: [129] }],
    }
    const rows = buildMainPropRows(rankLevel, 'brief')

    expect(rows[0]?.values[0]).toBe('129')
    expect(rows[0]?.values[1]).toBe('—')
    expect(rows[0]?.values).toHaveLength(9)
  })

  it('returns an empty list without data', () => {
    expect(buildMainPropRows(undefined, 'brief')).toEqual([])
    expect(buildMainPropRows({ rankLevel: 5 }, 'brief')).toEqual([])
  })

  it('falls back to the raw enum for unknown prop types', () => {
    const rows = buildMainPropRows(
      { rankLevel: 5, mainProps: [{ propType: 'FIGHT_PROP_UNKNOWN', values: [1] }] },
      'brief',
    )

    expect(rows[0]?.label).toBe('FIGHT_PROP_UNKNOWN')
  })
})

describe('buildAppendPropRows', () => {
  it('keeps the payload length without clipping', () => {
    const rows = buildAppendPropRows(createRankLevel(5), 'brief')

    expect(rows).toHaveLength(1)
    expect(rows[0]?.values).toEqual(['209', '239', '269', '299'])
  })

  it('returns an empty list without data', () => {
    expect(buildAppendPropRows(undefined, 'brief')).toEqual([])
    expect(buildAppendPropRows({ rankLevel: 5 }, 'brief')).toEqual([])
  })
})

describe('pickAvailableRank', () => {
  it('prefers an exact match', () => {
    expect(pickAvailableRank(4, [1, 2, 3, 4, 5])).toBe(4)
  })

  it('falls back to the closest lower rank', () => {
    expect(pickAvailableRank(5, [1, 2, 3, 4])).toBe(4)
  })

  it('falls back to the smallest rank when nothing is lower', () => {
    expect(pickAvailableRank(2, [4, 5])).toBe(4)
  })

  it('keeps the target when no rank is available', () => {
    expect(pickAvailableRank(3, [])).toBe(3)
  })
})

describe('pickRankLevel', () => {
  it('returns the matching rank level', () => {
    const ranks = [createRankLevel(3), createRankLevel(5)]

    expect(pickRankLevel(ranks, 5)?.rankLevel).toBe(5)
  })

  it('falls back to the first rank level when missing', () => {
    const ranks = [createRankLevel(3), createRankLevel(5)]

    expect(pickRankLevel(ranks, 1)?.rankLevel).toBe(3)
  })

  it('returns undefined without data', () => {
    expect(pickRankLevel(undefined, 5)).toBeUndefined()
    expect(pickRankLevel([], 5)).toBeUndefined()
  })
})
