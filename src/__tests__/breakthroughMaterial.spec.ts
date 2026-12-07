import { describe, expect, it } from 'vitest'

import type { LevelUpMaterial } from '../types'
import {
  buildBreakthroughStages,
  collectBreakthroughMaterials,
  mergeMaterials,
} from '../utils/material'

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

    const anchors = stages[stages.length - 1]?.costItems ?? []
    const merged = mergeMaterials(raw, anchors)

    expect(merged.map((item) => item.id)).toEqual([6, 5, 4, 3, 2, 1, undefined])
    expect(merged.find((item) => item.name === '摩拉')?.count).toBe(420000)
  })

  it('returns an empty list when the target cap is not above the current cap', () => {
    expect(collectBreakthroughMaterials(stages, 20, 20)).toEqual([])
    expect(collectBreakthroughMaterials(stages, 40, 20)).toEqual([])
  })
})
