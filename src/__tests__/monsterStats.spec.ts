import { describe, expect, it } from 'vitest'

import type { MonsterBaseInfoResponse } from '../types'
import {
  buildMonsterAttributeItems,
  buildMonsterResistanceItems,
  formatMonsterValue,
  formatResistance,
  getMonsterLevelValue,
  MONSTER_MAX_LEVEL,
  splitMonsterDescription,
} from '../utils/monsterStats'

const levels = Array.from({ length: 200 }, (_, index) => 10 + index)

function createMonster(overrides: Partial<MonsterBaseInfoResponse> = {}): MonsterBaseInfoResponse {
  return {
    hp: levels,
    attack: levels.map((value) => value * 2),
    defense: levels.map((value) => value * 3),
    fireSubHurt: 0.1,
    waterSubHurt: 0.15,
    iceSubHurt: 0.075,
    elecSubHurt: 0.1,
    windSubHurt: 0.1,
    rockSubHurt: 0.1,
    grassSubHurt: 0.1,
    physicalSubHurt: 0.1,
    ...overrides,
  }
}

describe('getMonsterLevelValue', () => {
  it('maps level numbers to array indexes', () => {
    expect(getMonsterLevelValue(levels, 1)).toBe(10)
    expect(getMonsterLevelValue(levels, 95)).toBe(104)
    expect(getMonsterLevelValue(levels, 200)).toBe(209)
  })

  it('clamps levels into the supported range', () => {
    expect(getMonsterLevelValue(levels, 0)).toBe(10)
    expect(getMonsterLevelValue(levels, 201)).toBe(levels[MONSTER_MAX_LEVEL - 1])
  })

  it('returns undefined without data', () => {
    expect(getMonsterLevelValue(undefined, 1)).toBeUndefined()
    expect(getMonsterLevelValue([], 1)).toBeUndefined()
  })
})

describe('formatMonsterValue', () => {
  it('rounds values to integers and marks missing data', () => {
    expect(formatMonsterValue(143568.1223424)).toBe('143568')
    expect(formatMonsterValue(0)).toBe('0')
    expect(formatMonsterValue(undefined)).toBe('—')
    expect(formatMonsterValue(Number.NaN)).toBe('—')
  })
})

describe('formatResistance', () => {
  it('renders resistance as trimmed percentages', () => {
    expect(formatResistance(0.1)).toBe('10%')
    expect(formatResistance(0.075)).toBe('7.5%')
    expect(formatResistance(0.155)).toBe('15.5%')
    expect(formatResistance(0)).toBe('0%')
    expect(formatResistance(undefined)).toBe('—')
  })
})

describe('buildMonsterAttributeItems', () => {
  it('builds hp, attack and defense for the selected level', () => {
    const items = buildMonsterAttributeItems(createMonster(), 95)

    expect(items.map((item) => item.label)).toEqual(['生命值', '攻击力', '防御力'])
    expect(items.map((item) => item.value)).toEqual(['104', '208', '312'])
  })

  it('marks missing defense as a dash', () => {
    const items = buildMonsterAttributeItems(createMonster({ defense: [] }), 1)

    expect(items[2]?.value).toBe('—')
  })
})

describe('buildMonsterResistanceItems', () => {
  it('builds the eight resistances in order', () => {
    const items = buildMonsterResistanceItems(createMonster())

    expect(items).toHaveLength(8)
    expect(items[0]).toEqual({ label: '火元素抗性', value: '10%' })
    expect(items[2]).toEqual({ label: '冰元素抗性', value: '7.5%' })
    expect(items[7]).toEqual({ label: '物理抗性', value: '10%' })
  })

  it('marks missing resistances as a dash', () => {
    const items = buildMonsterResistanceItems(createMonster({ fireSubHurt: undefined }))

    expect(items[0]?.value).toBe('—')
  })
})

describe('splitMonsterDescription', () => {
  it('splits real newlines into paragraphs', () => {
    expect(splitMonsterDescription(['a\nb', 'c'])).toEqual(['a', 'b', 'c'])
  })

  it('splits literal newline escapes into paragraphs', () => {
    expect(splitMonsterDescription(['x\\ny'])).toEqual(['x', 'y'])
  })

  it('drops blank paragraphs and handles empty input', () => {
    expect(splitMonsterDescription(['a\n\nb'])).toEqual(['a', 'b'])
    expect(splitMonsterDescription(['  '])).toEqual([])
    expect(splitMonsterDescription(undefined)).toEqual([])
    expect(splitMonsterDescription([])).toEqual([])
  })
})
