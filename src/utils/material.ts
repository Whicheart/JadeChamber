import type { CostItem } from '../types'

/** 材料表类型：突破与天赋的类别优先级不同。 */
export type MaterialKind = 'breakthrough' | 'talent'

/** 材料档位：level 为该档位达到的等级（突破为 unlockMaxLevel，天赋为 level）。 */
export interface MaterialLevel {
  level: number
  moraCost?: number
  costItems?: CostItem[]
}

const MORA_ITEM: CostItem = { name: '摩拉', iconName: 'UI_ItemIcon_202' }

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
