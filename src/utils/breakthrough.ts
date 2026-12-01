import type { CostItem, LevelUpMaterial } from '../types'
import { MORA_ITEM } from './material'

/** 一次角色突破：触发等级为进行突破的等级，unlockMaxLevel 为突破后解锁的上限。 */
export interface BreakthroughStage {
  triggerLevel: number
  unlockMaxLevel: number
  moraCost?: number
  costItems?: CostItem[]
}

const FIRST_BREAKTHROUGH_LEVEL = 20
const MAX_BREAKTHROUGH_LEVEL = 90
const FALLBACK_CAPS = [20, 40, 50, 60, 70, 80, 90]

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

/** 将等级限制在 1-90 的整数范围内。 */
export function normalizeBreakthroughLevel(value: number): number {
  if (!Number.isFinite(value)) return 1

  return Math.min(MAX_BREAKTHROUGH_LEVEL, Math.max(1, Math.round(value)))
}

function breakthroughCaps(stages: BreakthroughStage[]): number[] {
  const caps = stages.length
    ? [
        stages[0]?.triggerLevel ?? FIRST_BREAKTHROUGH_LEVEL,
        ...stages.map((stage) => stage.unlockMaxLevel),
      ]
    : FALLBACK_CAPS

  return [...new Set(caps)].filter((cap) => Number.isFinite(cap) && cap > 0).sort((a, b) => a - b)
}

function nextBreakthroughCap(level: number, stages: BreakthroughStage[]): number {
  const caps = breakthroughCaps(stages)

  return caps.find((cap) => cap >= level) ?? caps[caps.length - 1] ?? MAX_BREAKTHROUGH_LEVEL
}

/** 判断该等级是否是可选“突破前/突破后”的节点。 */
export function isBreakthroughTrigger(level: number, stages: BreakthroughStage[]): boolean {
  return stages.some((stage) => stage.triggerLevel === level)
}

/** 等级变化时尽量保留原上限；原上限不合法时取能容纳新等级的最小上限。 */
export function chooseBreakthroughCap(
  level: number,
  previousCap: number,
  stages: BreakthroughStage[],
): number {
  const normalized = normalizeBreakthroughLevel(level)
  const stage = stages.find((item) => item.triggerLevel === normalized)
  const candidates = stage
    ? [normalized, stage.unlockMaxLevel]
    : [nextBreakthroughCap(normalized, stages)]

  if (candidates.includes(previousCap)) return previousCap

  return candidates[0] ?? nextBreakthroughCap(normalized, stages)
}

/** 将“等级 + 是否已突破”换算成该状态下已经解锁的等级上限。 */
export function resolveBreakthroughCap(
  level: number,
  ascended: boolean,
  stages: BreakthroughStage[],
): number {
  const normalized = normalizeBreakthroughLevel(level)
  const stage = stages.find((item) => item.triggerLevel === normalized)

  if (stage) return ascended ? stage.unlockMaxLevel : normalized

  return nextBreakthroughCap(normalized, stages)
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
