import type { Contains } from '../types'

/** 圣遗物部位。 */
export type RelicSlot = 'flower' | 'plume' | 'sands' | 'goblet' | 'circlet'

/** 部位展示顺序，与游戏内部位顺序一致。 */
const SLOT_ORDER: RelicSlot[] = ['flower', 'plume', 'sands', 'goblet', 'circlet']

const SLOT_LABELS: Record<RelicSlot, string> = {
  flower: '生之花',
  plume: '死之羽',
  sands: '时之沙',
  goblet: '空之杯',
  circlet: '理之冠',
}

/**
 * 图标名后缀到部位的映射。
 * 依据游戏资源命名规律。
 */
const SLOT_BY_SUFFIX: Record<string, RelicSlot> = {
  '1': 'goblet',
  '2': 'plume',
  '3': 'circlet',
  '4': 'flower',
  '5': 'sands',
}

/** 解析部件图标名对应的部位；无法识别时返回 undefined。 */
export function parseRelicSlot(iconName?: string): RelicSlot | undefined {
  if (!iconName) return undefined

  const separator = iconName.lastIndexOf('_')
  if (separator < 0) return undefined

  return SLOT_BY_SUFFIX[iconName.slice(separator + 1)]
}

/** 部位中文名；部位未知时返回空字符串。 */
export function getRelicSlotLabel(slot?: RelicSlot): string {
  return slot ? SLOT_LABELS[slot] : ''
}

function slotRank(slot?: RelicSlot): number {
  return slot ? SLOT_ORDER.indexOf(slot) : SLOT_ORDER.length
}

/** 按游戏内固定部位顺序排列部件；无法识别部位的部件排在末尾并保持原顺序。 */
export function sortRelicParts(parts: Contains[]): Contains[] {
  return parts
    .map((part, index) => ({
      part,
      index,
      rank: slotRank(parseRelicSlot(part.iconName)),
    }))
    .sort((left, right) => left.rank - right.rank || left.index - right.index)
    .map((entry) => entry.part)
}

/** 套装效果：生效件数与对应描述。 */
export interface RelicAffix {
  count: number
  desc: string
}

/** 按下标把生效件数与描述配对；长度不一致时以较短的一侧为准。 */
export function pairRelicAffixes(counts?: number[], descriptions?: string[]): RelicAffix[] {
  if (!counts?.length || !descriptions?.length) return []

  const length = Math.min(counts.length, descriptions.length)
  const affixes: RelicAffix[] = []

  for (let index = 0; index < length; index += 1) {
    const count = counts[index]
    const desc = descriptions[index]
    if (count == null || !desc) continue

    affixes.push({ count, desc })
  }

  return affixes
}

/** 星级文本；缺失或非法值返回空字符串。 */
export function formatRankLevel(maxRankLevel?: number): string {
  return maxRankLevel != null && maxRankLevel > 0 ? `${maxRankLevel} 星` : ''
}
