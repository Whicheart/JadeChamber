import { describe, expect, it } from 'vitest'

import type { LevelUpMaterial } from '../types'
import { buildBreakthroughStages } from '../utils/material'
import {
  chooseBreakthroughCap,
  isBreakthroughTrigger,
  normalizeBreakthroughLevel,
  resolveBreakthroughCap,
} from '../utils/breakthroughCap'

const levels: LevelUpMaterial[] = [
  { promoteLevel: 1, unlockMaxLevel: 40 },
  { promoteLevel: 2, unlockMaxLevel: 50 },
  { promoteLevel: 3, unlockMaxLevel: 60 },
  { promoteLevel: 4, unlockMaxLevel: 70 },
  { promoteLevel: 5, unlockMaxLevel: 80 },
  { promoteLevel: 6, unlockMaxLevel: 90 },
]

const stages = buildBreakthroughStages(levels)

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
