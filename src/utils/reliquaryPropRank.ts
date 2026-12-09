import type { RankLevel } from '../types'

/** 数值精度模式：简略显示整数或 1 位百分比，详细统一显示 3 位小数。 */
export type PropValueMode = 'brief' | 'detailed'

/** 词条表格的一行。 */
export interface PropTableRow {
  propType: string
  label: string
  values: string[]
}

/** 各星级的主词条强化上限，依据游戏内规则。 */
const RANK_MAX_LEVEL: Record<number, number> = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
}

const MAX_RANK = 5
const DEFAULT_RANK = 5
const DEFAULT_MAX_LEVEL = 20

/** 词条枚举到简称的映射，覆盖主词条与副词条。 */
const PROP_LABELS: Record<string, string> = {
  FIGHT_PROP_HP: '生命',
  FIGHT_PROP_HP_PERCENT: '生命%',
  FIGHT_PROP_ATTACK: '攻击',
  FIGHT_PROP_ATTACK_PERCENT: '攻击%',
  FIGHT_PROP_DEFENSE: '防御',
  FIGHT_PROP_DEFENSE_PERCENT: '防御%',
  FIGHT_PROP_CRITICAL: '暴率',
  FIGHT_PROP_CRITICAL_HURT: '暴伤',
  FIGHT_PROP_CHARGE_EFFICIENCY: '充能',
  FIGHT_PROP_HEAL_ADD: '治疗',
  FIGHT_PROP_ELEMENT_MASTERY: '精通',
  FIGHT_PROP_FIRE_ADD_HURT: '火伤',
  FIGHT_PROP_ELEC_ADD_HURT: '雷伤',
  FIGHT_PROP_WATER_ADD_HURT: '水伤',
  FIGHT_PROP_WIND_ADD_HURT: '风伤',
  FIGHT_PROP_ROCK_ADD_HURT: '岩伤',
  FIGHT_PROP_GRASS_ADD_HURT: '草伤',
  FIGHT_PROP_ICE_ADD_HURT: '冰伤',
  FIGHT_PROP_PHYSICAL_ADD_HURT: '物伤',
}

/** 以百分比形式展示的词条。 */
const PERCENT_PROPS = new Set([
  'FIGHT_PROP_HP_PERCENT',
  'FIGHT_PROP_ATTACK_PERCENT',
  'FIGHT_PROP_DEFENSE_PERCENT',
  'FIGHT_PROP_CRITICAL',
  'FIGHT_PROP_CRITICAL_HURT',
  'FIGHT_PROP_CHARGE_EFFICIENCY',
  'FIGHT_PROP_HEAL_ADD',
  'FIGHT_PROP_FIRE_ADD_HURT',
  'FIGHT_PROP_ELEC_ADD_HURT',
  'FIGHT_PROP_WATER_ADD_HURT',
  'FIGHT_PROP_WIND_ADD_HURT',
  'FIGHT_PROP_ROCK_ADD_HURT',
  'FIGHT_PROP_GRASS_ADD_HURT',
  'FIGHT_PROP_ICE_ADD_HURT',
  'FIGHT_PROP_PHYSICAL_ADD_HURT',
])

/** 词条简称；未收录的枚举原样返回。 */
export function getPropLabel(propType?: string): string {
  if (!propType) return ''

  return PROP_LABELS[propType] ?? propType
}

/** 判断词条是否以百分比展示。 */
export function isPercentProp(propType?: string): boolean {
  return propType ? PERCENT_PROPS.has(propType) : false
}

/** 将星级限制在 1-5 的整数范围内；缺失或非法值按 5 星处理。 */
export function normalizeRank(rank?: number): number {
  if (rank == null || !Number.isFinite(rank)) return DEFAULT_RANK

  return Math.min(MAX_RANK, Math.max(1, Math.round(rank)))
}

/** 该星级的主词条强化上限。 */
export function getRankMaxLevel(rank?: number): number {
  return RANK_MAX_LEVEL[normalizeRank(rank)] ?? DEFAULT_MAX_LEVEL
}

/** 在可用星级中挑选与目标最接近的星级：优先精确匹配，其次不大于目标的最近星级，最后取最小星级。 */
export function pickAvailableRank(rank: number, available: number[]): number {
  if (available.length === 0 || available.includes(rank)) return rank

  const lowerRanks = available.filter((item) => item <= rank)
  const fallback = lowerRanks[lowerRanks.length - 1] ?? available[0]

  return fallback ?? rank
}

/**
 * 去掉末尾的 0，并保证至少保留一位小数。
 * 例如 7.000 → 7.0、4.080 → 4.08、186.500 → 186.5。
 */
function trimTrailingZeros(text: string): string {
  const trimmed = text.includes('.') ? text.replace(/0+$/, '').replace(/\.$/, '') : text

  return trimmed.includes('.') ? trimmed : `${trimmed}.0`
}

/**
 * 格式化词条数值。
 * 简略：百分比保留 1 位小数，非百分比四舍五入取整；
 * 详细：先保留 3 位小数，再去掉末尾的 0（至少保留 1 位小数）。
 * 缺失或非法值显示破折号。
 */
export function formatPropValue(
  propType: string | undefined,
  value: number | undefined,
  mode: PropValueMode,
): string {
  if (value == null || !Number.isFinite(value)) return '—'

  const percent = isPercentProp(propType)
  const scaled = percent ? value * 100 : value

  if (mode === 'detailed') {
    return `${trimTrailingZeros(scaled.toFixed(3))}${percent ? '%' : ''}`
  }

  return percent ? `${scaled.toFixed(1)}%` : String(Math.round(scaled))
}

/** 构造主词条表格行：按该星级上限截取等级，缺失等级显示破折号。 */
export function buildMainPropRows(
  rankLevel: RankLevel | undefined,
  mode: PropValueMode,
): PropTableRow[] {
  if (!rankLevel?.mainProps?.length) return []

  const maxLevel = getRankMaxLevel(rankLevel.rankLevel)
  const columns = maxLevel + 1

  return rankLevel.mainProps.map((prop) => {
    const values = prop.values ?? []
    const cells = Array.from({ length: columns }, (_, index) =>
      formatPropValue(prop.propType, values[index], mode),
    )

    return {
      propType: prop.propType ?? '',
      label: getPropLabel(prop.propType),
      values: cells,
    }
  })
}

/** 构造副词条表格行：数值为单次强化档位，按接口实际长度展示。 */
export function buildAppendPropRows(
  rankLevel: RankLevel | undefined,
  mode: PropValueMode,
): PropTableRow[] {
  if (!rankLevel?.appendProps?.length) return []

  return rankLevel.appendProps.map((prop) => ({
    propType: prop.propType ?? '',
    label: getPropLabel(prop.propType),
    values: (prop.values ?? []).map((value) => formatPropValue(prop.propType, value, mode)),
  }))
}

/** 按星级挑选词条档位数据；找不到时回退到第一个可用星级。 */
export function pickRankLevel(
  rankLevels: RankLevel[] | undefined,
  rank: number,
): RankLevel | undefined {
  if (!rankLevels?.length) return undefined

  return rankLevels.find((item) => item.rankLevel === rank) ?? rankLevels[0]
}
