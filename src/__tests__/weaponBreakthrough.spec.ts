import { describe, expect, it } from 'vitest'

import type { Material } from '../types'
import { collectBreakthroughMaterials, mergeMaterials } from '../utils/material'
import { buildWeaponBreakthroughStages } from '../utils/weaponBreakthrough'

const materials: Material[] = [1, 2, 3, 4, 5, 6].map((promoteLevel) => ({
  promoteLevel,
  maxLevel: 30 + promoteLevel * 10,
  mora: promoteLevel * 100,
  costItems: [{ id: promoteLevel, name: `材料${promoteLevel}`, count: 1 }],
}))

describe('weaponBreakthrough', () => {
  it('maps weapon materials to breakthrough stages in order', () => {
    const stages = buildWeaponBreakthroughStages([...materials].reverse())

    expect(stages.map((stage) => stage.triggerLevel)).toEqual([20, 40, 50, 60, 70, 80])
    expect(stages.map((stage) => stage.unlockMaxLevel)).toEqual([40, 50, 60, 70, 80, 90])
  })

  it('collects the full 1-90 breakthrough cost', () => {
    const stages = buildWeaponBreakthroughStages(materials)
    const anchors = stages[stages.length - 1]?.costItems ?? []
    const items = mergeMaterials(collectBreakthroughMaterials(stages, 20, 90), anchors)

    expect(items.find((item) => item.name === '摩拉')?.count).toBe(2100)
    expect(items).toHaveLength(7)
  })

  it('returns no items when the target cap is not higher', () => {
    const stages = buildWeaponBreakthroughStages(materials)

    expect(collectBreakthroughMaterials(stages, 90, 90)).toEqual([])
  })
})
