import { describe, expect, it } from 'vitest'

import {
  displayValue,
  formatAbyssProgress,
  formatEquipType,
  formatFriendshipCount,
  formatPanelAttribute,
  formatPanelStat,
  formatRegion,
  formatSignature,
  formatStygianProgress,
  formatTheaterProgress,
  isPercentPropId,
  isPercentPropType,
} from '../utils/accountFormat'

describe('accountFormat', () => {
  it('formats equip types with Chinese labels and fallback', () => {
    expect(formatEquipType('EQUIP_BRACER')).toBe('生之花')
    expect(formatEquipType('EQUIP_NECKLACE')).toBe('死之羽')
    expect(formatEquipType('EQUIP_SHOES')).toBe('时之沙')
    expect(formatEquipType('EQUIP_RING')).toBe('空之杯')
    expect(formatEquipType('EQUIP_DRESS')).toBe('理之冠')
    expect(formatEquipType('UNKNOWN')).toBe('UNKNOWN')
    expect(formatEquipType(null)).toBe('未知部位')
  })

  it('detects percent prop types', () => {
    expect(isPercentPropType('FIGHT_PROP_ATTACK_PERCENT')).toBe(true)
    expect(isPercentPropType('FIGHT_PROP_CRITICAL')).toBe(true)
    expect(isPercentPropType('FIGHT_PROP_CRITICAL_HURT')).toBe(true)
    expect(isPercentPropType('FIGHT_PROP_CHARGE_EFFICIENCY')).toBe(true)
    expect(isPercentPropType('FIGHT_PROP_HEAL_ADD')).toBe(true)
    expect(isPercentPropType('FIGHT_PROP_PHYSICAL_ADD_HURT')).toBe(true)
    expect(isPercentPropType('FIGHT_PROP_FIRE_ADD_HURT')).toBe(true)
    expect(isPercentPropType('FIGHT_PROP_HP')).toBe(false)
    expect(isPercentPropType('FIGHT_PROP_BASE_ATTACK')).toBe(false)
    expect(isPercentPropType('FIGHT_PROP_ELEMENT_MASTERY')).toBe(false)
  })

  it('formats equipment stats with percentage point values', () => {
    expect(formatPanelStat({ propType: 'FIGHT_PROP_HP', value: 4780 })).toBe('4780')
    expect(formatPanelStat({ propType: 'FIGHT_PROP_ATTACK_PERCENT', value: 49.6 })).toBe('49.6%')
    expect(formatPanelStat({ propType: 'FIGHT_PROP_CRITICAL', value: 3.9 })).toBe('3.9%')
    expect(formatPanelStat({ propType: 'FIGHT_PROP_CHARGE_EFFICIENCY', value: 16 })).toBe('16%')
    expect(formatPanelStat({ propType: 'FIGHT_PROP_ELEMENT_MASTERY', value: 39.63 })).toBe('39.6')
    expect(formatPanelStat(null)).toBe('—')
    expect(formatPanelStat({ propType: 'FIGHT_PROP_HP', value: Number.NaN })).toBe('—')
  })

  it('detects percent panel prop ids', () => {
    expect(isPercentPropId(20)).toBe(true)
    expect(isPercentPropId(22)).toBe(true)
    expect(isPercentPropId(30)).toBe(true)
    expect(isPercentPropId(46)).toBe(true)
    expect(isPercentPropId(2000)).toBe(false)
    expect(isPercentPropId(28)).toBe(false)
    expect(isPercentPropId(undefined)).toBe(false)
  })

  it('formats panel attributes with ratio values multiplied by 100', () => {
    expect(formatPanelAttribute({ propId: 2000, value: 14241.18 })).toBe('14241.2')
    expect(formatPanelAttribute({ propId: 2001, value: 2367.05 })).toBe('2367.1')
    expect(formatPanelAttribute({ propId: 28, value: 39.63 })).toBe('39.6')
    expect(formatPanelAttribute({ propId: 20, value: 0.5194 })).toBe('51.9%')
    expect(formatPanelAttribute({ propId: 22, value: 1.9392 })).toBe('193.9%')
    expect(formatPanelAttribute({ propId: 23, value: 1 })).toBe('100%')
    expect(formatPanelAttribute({ propId: 30, value: 1.083 })).toBe('108.3%')
    expect(formatPanelAttribute({ propId: 46, value: 0.15 })).toBe('15%')
    expect(formatPanelAttribute(null)).toBe('—')
  })

  it('displays fallback text for missing values', () => {
    expect(displayValue(null)).toBe('未提供')
    expect(displayValue(undefined)).toBe('未提供')
    expect(displayValue('')).toBe('未提供')
    expect(displayValue(0)).toBe('0')
    expect(displayValue(false)).toBe('false')
    expect(displayValue('abc', '—')).toBe('abc')
  })

  it('formats server regions with player-facing names', () => {
    expect(formatRegion('cn_gf01')).toBe('官服·天空岛')
    expect(formatRegion('cn_qd01')).toBe('B服·世界树')
    expect(formatRegion('os_asia')).toBe('亚服')
    expect(formatRegion('os_usa')).toBe('美服')
    expect(formatRegion('os_euro')).toBe('欧服')
    expect(formatRegion('os_cht')).toBe('港澳台服')
    expect(formatRegion('other')).toBe('其他服务器')
    expect(formatRegion(null)).toBe('未提供')
  })

  it('formats player progress and friendship data', () => {
    expect(formatAbyssProgress(12, 3, 36)).toBe('第 12 层第 3 间 · 36 星')
    expect(formatAbyssProgress(12, null, 36)).toBe('第 12 层 · 36 星')
    expect(formatAbyssProgress(null, null, null)).toBe('未提供')
    expect(formatTheaterProgress(10, 10)).toBe('第 10 幕 · 10 星')
    expect(formatTheaterProgress(null, 8)).toBe('8 星')
    expect(formatTheaterProgress()).toBe('未提供')
    expect(formatStygianProgress(3, 79, 2800)).toBe('难度 3 · 用时 1分19秒 · 积分 2800')
    expect(formatStygianProgress(3, 45)).toBe('难度 3 · 用时 45秒')
    expect(formatStygianProgress()).toBe('未提供')
    expect(formatFriendshipCount(33)).toBe('33 名')
    expect(formatFriendshipCount(0)).toBe('0 名')
    expect(formatFriendshipCount(null)).toBe('未提供')
    expect(formatSignature('  ')).toBe('未填写签名')
    expect(formatSignature('玩家签名')).toBe('玩家签名')
  })
})
