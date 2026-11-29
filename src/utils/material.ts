import type { CostItem } from '../types'

/** 材料档位：level 为该档位达到的等级（突破为 unlockMaxLevel，天赋为 level）。 */
export interface MaterialLevel {
  level: number
  moraCost?: number
  costItems?: CostItem[]
}

const MORA_ITEM: CostItem = { name: '摩拉', iconName: 'UI_ItemIcon_202' }

/** 取 (from, to] 区间内的档位，累加材料与摩拉；摩拉作为材料项返回。 */
export function collectMaterials(levels: MaterialLevel[], from: number, to: number): CostItem[] {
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

/** 按 id（缺失时按名称）合并多组材料，数量相加；过滤数量为 0 的项，并按 id 降序排列（无 id 的摩拉排最后）。 */
export function mergeMaterials(groups: CostItem[][]): CostItem[] {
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
    .sort((a, b) => (b.id ?? 0) - (a.id ?? 0))
}
