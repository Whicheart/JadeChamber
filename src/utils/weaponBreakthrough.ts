import type { LevelUpMaterial, Material } from '../types'
import { buildBreakthroughStages, type BreakthroughStage } from './material'

/** 将武器材料映射为通用突破档位；触发等级与上限规则复用角色突破。 */
export function buildWeaponBreakthroughStages(materials: Material[]): BreakthroughStage[] {
  const levels: LevelUpMaterial[] = materials.map((material) => ({
    promoteLevel: material.promoteLevel,
    unlockMaxLevel: material.maxLevel,
    moraCost: material.mora,
    costItems: material.costItems,
  }))

  return buildBreakthroughStages(levels)
}
