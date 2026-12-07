import type { CostItem, LevelUpMaterial } from '../types'
import { FIRST_BREAKTHROUGH_LEVEL } from './breakthroughCap'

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

function numericId(item: CostItem): number {
  const id = item.id == null ? Number.NaN : Number(item.id)

  return Number.isFinite(id) ? id : -1
}

/**
 * 合并材料数量，并按最后一档的材料族顺序排列。
 *
 * 最后一档的每件材料是该族品质最高的锚点；低品质变体归入“ID 不小于它
 * 的最小锚点”。同一族内按 ID 降序，保证高品质在前；摩拉单独放最后。
 */
export function mergeMaterials(items: CostItem[], anchors: CostItem[]): CostItem[] {
  const merged = new Map<string, CostItem>()
  let mora = 0

  for (const item of items) {
    if (item.name === MORA_ITEM.name) {
      mora += item.count ?? 0
      continue
    }

    const key = itemKey(item)
    const existing = merged.get(key)
    if (existing) {
      existing.count = (existing.count ?? 0) + (item.count ?? 0)
    } else {
      merged.set(key, { ...item, count: item.count ?? 0 })
    }
  }

  const anchorEntries = anchors.flatMap((item, order) => {
    const id = Number(item.id)

    return Number.isFinite(id) ? [{ item, id, order }] : []
  })
  const sortedAnchors = [...anchorEntries].sort((a, b) => a.id - b.id)
  const families = new Map<number, CostItem[]>()
  const newFamilies: CostItem[][] = []

  for (const item of merged.values()) {
    if ((item.count ?? 0) <= 0) continue

    const id = item.id == null ? Number.NaN : Number(item.id)
    const anchor = Number.isFinite(id)
      ? sortedAnchors.find((candidate) => candidate.id >= id)
      : anchorEntries.find((candidate) => candidate.item.name === item.name)

    if (!anchor) {
      newFamilies.push([item])
      continue
    }

    const family = families.get(anchor.order)
    if (family) {
      family.push(item)
    } else {
      families.set(anchor.order, [item])
    }
  }

  const result: CostItem[] = []

  for (const anchor of anchorEntries) {
    const family = families.get(anchor.order)
    if (!family) continue

    family.sort((a, b) => numericId(b) - numericId(a))
    result.push(...family)
  }

  for (const family of newFamilies) {
    family.sort((a, b) => numericId(b) - numericId(a))
    result.push(...family)
  }

  if (mora > 0) result.push({ ...MORA_ITEM, count: mora })

  return result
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
