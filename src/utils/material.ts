import type { CostItem, LevelUpMaterial } from '../types'
import { FIRST_BREAKTHROUGH_LEVEL } from './breakthroughCap'

/** 材料表类型：突破与天赋的类别优先级不同。 */
export type MaterialKind = 'breakthrough' | 'talent'

/** 材料档位：level 为该档位达到的等级。 */
export interface MaterialLevel {
  level: number
  moraCost?: number
  costItems?: CostItem[]
}

/** 一次角色突破：触发等级为进行突破的等级，unlockMaxLevel 为突破后解锁的上限。 */
export interface BreakthroughStage {
  triggerLevel: number
  unlockMaxLevel: number
  moraCost?: number
  costItems?: CostItem[]
}

export const MORA_ITEM: CostItem = { name: '摩拉', iconName: 'UI_ItemIcon_202' }

/** 突破材料类别优先级：水晶 → boss 产物 → 地区特产 → 小怪产物。 */
const BREAKTHROUGH_ORDER: Record<string, number> = {
  '1041': 0,
  '1130': 1,
  '1012': 2,
  '1000': 2,
  '1121': 3,
  '1120': 3,
}

/** 天赋材料类别优先级：天赋书 → 小怪产物 → 周本产物；皇冠单独处理。 */
const TALENT_ORDER: Record<string, number> = {
  '1043': 0,
  '1121': 1,
  '1120': 1,
  '1130': 2,
}

function materialRank(item: CostItem, kind: MaterialKind): number {
  if (item.id == null) return 5 // 摩拉

  if (kind === 'talent' && item.id === 104319) return 3 // 智识之冕

  const prefix = String(item.id).slice(0, 4)
  const order = kind === 'breakthrough' ? BREAKTHROUGH_ORDER : TALENT_ORDER

  return order[prefix] ?? 4 // 未知前缀排在摩拉之前
}

/** 取 (from, to] 区间内的天赋材料档位，累加材料与摩拉；摩拉作为材料项返回。 */
export function collectTalentMaterials(
  levels: MaterialLevel[],
  from: number,
  to: number,
): CostItem[] {
  if (from >= to) return []

  const items: CostItem[] = []
  let mora = 0

  for (const level of levels) {
    if (level.level <= from || level.level > to) continue
    if (level.costItems) items.push(...level.costItems)
    mora += level.moraCost ?? 0
  }

  if (mora > 0) items.push({ ...MORA_ITEM, count: mora })

  return items
}

function itemKey(item: CostItem): string {
  return item.id != null ? `id:${item.id}` : `name:${item.name ?? ''}`
}

/** 按 id（缺失时按名称）合并多组材料，数量相加；再按类别优先级与 id 降序排列，摩拉最后。 */
export function mergeMaterials(groups: CostItem[][], kind: MaterialKind): CostItem[] {
  const map = new Map<string, CostItem>()

  for (const group of groups) {
    for (const item of group) {
      const key = itemKey(item)
      const existing = map.get(key)
      if (existing) {
        existing.count = (existing.count ?? 0) + (item.count ?? 0)
      } else {
        map.set(key, { ...item, count: item.count ?? 0 })
      }
    }
  }

  return [...map.values()]
    .filter((item) => (item.count ?? 0) > 0)
    .sort((a, b) => materialRank(a, kind) - materialRank(b, kind) || (b.id ?? 0) - (a.id ?? 0))
}

/** 将角色资料中的突破材料整理成触发档；第一档触发 20 级，后续触发取上一档上限。 */
export function buildBreakthroughStages(levels: LevelUpMaterial[]): BreakthroughStage[] {
  const sorted = [...levels].sort(
    (a, b) => (a.promoteLevel ?? a.unlockMaxLevel ?? 0) - (b.promoteLevel ?? b.unlockMaxLevel ?? 0),
  )
  const stages: BreakthroughStage[] = []
  let previousUnlock: number | undefined

  for (const [index, item] of sorted.entries()) {
    const triggerLevel = index === 0 ? FIRST_BREAKTHROUGH_LEVEL : previousUnlock
    const unlockMaxLevel = item.unlockMaxLevel
    if (triggerLevel == null || unlockMaxLevel == null) continue
    if (!Number.isFinite(triggerLevel) || !Number.isFinite(unlockMaxLevel)) continue
    if (triggerLevel <= 0 || unlockMaxLevel <= triggerLevel) continue

    stages.push({
      triggerLevel,
      unlockMaxLevel,
      moraCost: item.moraCost,
      costItems: item.costItems,
    })
    previousUnlock = unlockMaxLevel
  }

  return stages
}

/** 取触发等级落在 [currentCap, targetCap) 内的突破档，累加材料与摩拉。 */
export function collectBreakthroughMaterials(
  stages: BreakthroughStage[],
  currentCap: number,
  targetCap: number,
): CostItem[] {
  if (targetCap <= currentCap) return []

  const items: CostItem[] = []

  for (const stage of stages) {
    if (stage.triggerLevel < currentCap || stage.triggerLevel >= targetCap) continue
    if (stage.costItems) items.push(...stage.costItems)

    const moraCost = stage.moraCost ?? 0
    if (moraCost > 0) items.push({ ...MORA_ITEM, count: moraCost })
  }

  return items
}
