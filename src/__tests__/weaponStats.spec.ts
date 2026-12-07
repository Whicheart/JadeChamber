import { describe, expect, it } from 'vitest'

import type { WeaponBaseInfoResponse } from '../types'
import {
  buildWeaponAttributeItems,
  formatWeaponSubStat,
  getWeaponLevelValue,
} from '../utils/weaponStats'

function weapon(overrides: Partial<WeaponBaseInfoResponse> = {}): WeaponBaseInfoResponse {
  return {
    name: '测试武器',
    atk: [100, 200, 300],
    subStatName: '暴击伤害',
    subStatValue: [0.1, 0.2, 0.3],
    ...overrides,
  }
}

describe('weaponStats', () => {
  it('gets level values within the 1-100 range', () => {
    expect(getWeaponLevelValue([10, 20, 30], 1)).toBe(10)
    expect(getWeaponLevelValue([10, 20, 30], 3)).toBe(30)
    expect(getWeaponLevelValue([10, 20, 30], 100)).toBeUndefined()
    expect(getWeaponLevelValue([10, 20, 30], 0)).toBe(10)
  })

  it('formats percentage sub stats', () => {
    expect(formatWeaponSubStat('暴击伤害', 0.2)).toBe('20%')
    expect(formatWeaponSubStat('元素精通', 120)).toBe('120')
  })

  it('builds attack and sub stat rows from the selected level', () => {
    expect(buildWeaponAttributeItems(weapon(), 2)).toEqual([
      { label: '基础攻击力', value: '200' },
      { label: '暴击伤害', value: '20%' },
    ])
  })

  it('shows a dash when data is missing', () => {
    expect(
      buildWeaponAttributeItems(weapon({ atk: undefined, subStatValue: undefined }), 90),
    ).toEqual([
      { label: '基础攻击力', value: '—' },
      { label: '暴击伤害', value: '—' },
    ])
    expect(buildWeaponAttributeItems(weapon({ subStatName: undefined }), 1)).toEqual([
      { label: '基础攻击力', value: '100' },
    ])
  })
})
