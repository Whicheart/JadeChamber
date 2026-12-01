import { describe, expect, it } from 'vitest'

import {
  buildBreakthroughStages,
  chooseBreakthroughCap,
  collectBreakthroughMaterials,
  isBreakthroughTrigger,
  normalizeBreakthroughLevel,
  resolveBreakthroughCap,
} from '../utils/breakthrough'
import type { LevelUpMaterial } from '../types'
import { mergeMaterials } from '../utils/material'

const levels: LevelUpMaterial[] = [
  {
    promoteLevel: 1,
    unlockMaxLevel: 40,
    moraCost: 20000,
    costItems: [{ id: 1, name: '甲', count: 1 }],
  },
  {
    promoteLevel: 2,
    unlockMaxLevel: 50,
    moraCost: 40000,
    costItems: [{ id: 2, name: '乙', count: 1 }],
  },
  {
    promoteLevel: 3,
    unlockMaxLevel: 60,
    moraCost: 60000,
    costItems: [{ id: 3, name: '丙', count: 1 }],
  },
  {
    promoteLevel: 4,
    unlockMaxLevel: 70,
    moraCost: 80000,
    costItems: [{ id: 4, name: '丁', count: 1 }],
  },
  {
    promoteLevel: 5,
    unlockMaxLevel: 80,
    moraCost: 100000,
    costItems: [{ id: 5, name: '戊', count: 1 }],
  },
  {
    promoteLevel: 6,
    unlockMaxLevel: 90,
    moraCost: 120000,
    costItems: [{ id: 6, name: '己', count: 1 }],
  },
]

const stages = buildBreakthroughStages(levels)

describe('buildBreakthroughStages', () => {
  it('maps the six material groups to trigger levels and unlocked caps', () => {
    expect(stages.map((stage) => [stage.triggerLevel, stage.unlockMaxLevel])).toEqual([
      [20, 40],
      [40, 50],
      [50, 60],
      [60, 70],
      [70, 80],
      [80, 90],
    ])
  })

  it('sorts groups by promote level before assigning triggers', () => {
    const reversed = buildBreakthroughStages([...levels].reverse())

    expect(reversed.map((stage) => stage.triggerLevel)).toEqual([20, 40, 50, 60, 70, 80])
  })
})

describe('normalizeBreakthroughLevel', () => {
  it('rounds and clamps to 1-90', () => {
    expect(normalizeBreakthroughLevel(0)).toBe(1)
    expect(normalizeBreakthroughLevel(40.6)).toBe(41)
    expect(normalizeBreakthroughLevel(100)).toBe(90)
    expect(normalizeBreakthroughLevel(Number.NaN)).toBe(1)
  })
})

describe('resolveBreakthroughCap', () => {
  it('returns the cap before or after the trigger', () => {
    expect(resolveBreakthroughCap(20, false, stages)).toBe(20)
    expect(resolveBreakthroughCap(20, true, stages)).toBe(40)
    expect(resolveBreakthroughCap(40, false, stages)).toBe(40)
    expect(resolveBreakthroughCap(40, true, stages)).toBe(50)
  })

  it('returns the smallest cap that can contain non-trigger levels', () => {
    expect(resolveBreakthroughCap(1, false, stages)).toBe(20)
    expect(resolveBreakthroughCap(30, false, stages)).toBe(40)
    expect(resolveBreakthroughCap(65, false, stages)).toBe(70)
    expect(resolveBreakthroughCap(90, false, stages)).toBe(90)
  })
})

describe('chooseBreakthroughCap', () => {
  it('keeps a cap that is still valid for the new level', () => {
    expect(chooseBreakthroughCap(40, 40, stages)).toBe(40)
    expect(chooseBreakthroughCap(40, 50, stages)).toBe(50)
    expect(chooseBreakthroughCap(20, 40, stages)).toBe(40)
  })

  it('falls back to the first valid cap when the old cap is invalid', () => {
    expect(chooseBreakthroughCap(30, 20, stages)).toBe(40)
    expect(chooseBreakthroughCap(50, 40, stages)).toBe(50)
  })
})

describe('isBreakthroughTrigger', () => {
  it('only allows the six trigger levels', () => {
    expect(isBreakthroughTrigger(20, stages)).toBe(true)
    expect(isBreakthroughTrigger(40, stages)).toBe(true)
    expect(isBreakthroughTrigger(30, stages)).toBe(false)
    expect(isBreakthroughTrigger(90, stages)).toBe(false)
  })
})

describe('collectBreakthroughMaterials', () => {
  it('collects the trigger at the current cap but not the target cap', () => {
    expect(collectBreakthroughMaterials(stages, 20, 40).map((item) => item.id)).toEqual([
      1,
      undefined,
    ])
    expect(
      collectBreakthroughMaterials(stages, 20, 40).find((item) => item.name === '摩拉')?.count,
    ).toBe(20000)
    expect(collectBreakthroughMaterials(stages, 40, 50).map((item) => item.id)).toEqual([
      2,
      undefined,
    ])
  })

  it('returns every crossed stage for a full range', () => {
    const raw = collectBreakthroughMaterials(stages, 20, 90)
    const ids = raw.map((item) => item.id).filter((id) => id != null)

    expect(ids).toEqual([1, 2, 3, 4, 5, 6])

    const merged = mergeMaterials([raw], 'breakthrough')
    expect(merged.find((item) => item.name === '摩拉')?.count).toBe(420000)
  })

  it('returns an empty list when the target cap is not above the current cap', () => {
    expect(collectBreakthroughMaterials(stages, 20, 20)).toEqual([])
    expect(collectBreakthroughMaterials(stages, 40, 20)).toEqual([])
  })
})
