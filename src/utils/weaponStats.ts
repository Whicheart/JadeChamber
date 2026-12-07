import type { AttributeItem, WeaponBaseInfoResponse } from '../types'
import { formatAscensionValue, formatAttributeValue } from './attributeFormat'

const MAX_WEAPON_LEVEL = 100

/** 取武器等级对应的数值；等级限制在 1-100。 */
export function getWeaponLevelValue(
  values: number[] | undefined,
  level: number,
): number | undefined {
  if (!Number.isFinite(level)) return undefined

  const index = Math.min(MAX_WEAPON_LEVEL, Math.max(1, Math.round(level))) - 1
  return values?.[index]
}

/** 格式化武器副属性；百分比属性沿用突破属性的百分比规则。 */
export function formatWeaponSubStat(name: string, value: number): string {
  return formatAscensionValue(name, value) || '—'
}

/** 组装武器属性面板的展示清单：基础攻击力 + 副属性。 */
export function buildWeaponAttributeItems(
  weapon: WeaponBaseInfoResponse,
  level: number,
): AttributeItem[] {
  const attack = getWeaponLevelValue(weapon.atk, level)
  const items: AttributeItem[] = [
    {
      label: '基础攻击力',
      value: attack == null ? '—' : formatAttributeValue(attack),
    },
  ]

  if (weapon.subStatName) {
    const subStat = getWeaponLevelValue(weapon.subStatValue, level)
    items.push({
      label: weapon.subStatName,
      value: subStat == null ? '—' : formatWeaponSubStat(weapon.subStatName, subStat),
    })
  }

  return items
}
