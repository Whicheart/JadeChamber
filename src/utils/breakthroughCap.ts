import type { BreakthroughStage } from './material'

export const FIRST_BREAKTHROUGH_LEVEL = 20
export const MAX_BREAKTHROUGH_LEVEL = 90

const FALLBACK_CAPS = [20, 40, 50, 60, 70, 80, 90]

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
