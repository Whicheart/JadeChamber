import type { EquipType, PanelAttribute, PanelStat } from '../types'

const EQUIP_TYPE_LABELS: Record<EquipType, string> = {
  EQUIP_BRACER: '生之花',
  EQUIP_NECKLACE: '死之羽',
  EQUIP_SHOES: '时之沙',
  EQUIP_RING: '空之杯',
  EQUIP_DRESS: '理之冠',
}

/** 部位筛选选项。 */
export const EQUIP_TYPE_OPTIONS: { value: EquipType; label: string }[] = [
  { value: 'EQUIP_BRACER', label: '生之花' },
  { value: 'EQUIP_NECKLACE', label: '死之羽' },
  { value: 'EQUIP_SHOES', label: '时之沙' },
  { value: 'EQUIP_RING', label: '空之杯' },
  { value: 'EQUIP_DRESS', label: '理之冠' },
]

/** 部位类型中文名称。 */
export function formatEquipType(equipType?: string | null): string {
  if (!equipType) return '未知部位'

  return EQUIP_TYPE_LABELS[equipType as EquipType] ?? equipType
}

const PERCENT_PROP_TYPES = new Set([
  'FIGHT_PROP_CRITICAL',
  'FIGHT_PROP_CRITICAL_HURT',
  'FIGHT_PROP_CHARGE_EFFICIENCY',
  'FIGHT_PROP_HEAL_ADD',
  'FIGHT_PROP_PHYSICAL_ADD_HURT',
  'FIGHT_PROP_FIRE_ADD_HURT',
  'FIGHT_PROP_ELEC_ADD_HURT',
  'FIGHT_PROP_WATER_ADD_HURT',
  'FIGHT_PROP_WIND_ADD_HURT',
  'FIGHT_PROP_ROCK_ADD_HURT',
  'FIGHT_PROP_GRASS_ADD_HURT',
  'FIGHT_PROP_ICE_ADD_HURT',
])

/** 装备属性是否以百分比显示（value 为百分数点值）。 */
export function isPercentPropType(propType?: string | null): boolean {
  if (!propType) return false

  return propType.endsWith('_PERCENT') || PERCENT_PROP_TYPES.has(propType)
}

const PERCENT_PROP_IDS = new Set([20, 22, 23, 26, 30, 40, 41, 42, 43, 44, 45, 46])

/** 面板属性是否以百分比显示（value 为小数比例）。 */
export function isPercentPropId(propId?: number | null): boolean {
  return typeof propId === 'number' && PERCENT_PROP_IDS.has(propId)
}

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '—'

  return String(Number(value.toFixed(1)))
}

/** 装备属性格式化：百分比属性追加百分号，其余保留必要小数。 */
export function formatPanelStat(stat?: Pick<PanelStat, 'propType' | 'value'> | null): string {
  if (!stat || typeof stat.value !== 'number' || !Number.isFinite(stat.value)) return '—'

  const text = formatNumber(stat.value)
  return isPercentPropType(stat.propType) ? `${text}%` : text
}

/** 面板属性格式化：比例类属性乘 100 后追加百分号。 */
export function formatPanelAttribute(
  attribute?: Pick<PanelAttribute, 'propId' | 'value'> | null,
): string {
  if (!attribute || typeof attribute.value !== 'number' || !Number.isFinite(attribute.value)) {
    return '—'
  }

  if (isPercentPropId(attribute.propId)) {
    return `${formatNumber(attribute.value * 100)}%`
  }

  return formatNumber(attribute.value)
}

/** 数据缺失时使用占位文本展示。 */
export function displayValue(value: unknown, placeholder = '未提供'): string {
  if (value === null || value === undefined || value === '') return placeholder

  return String(value)
}

const REGION_LABELS: Record<string, string> = {
  cn_gf01: '官服·天空岛',
  cn_qd01: 'B服·世界树',
  os_asia: '亚服',
  os_usa: '美服',
  os_euro: '欧服',
  os_cht: '港澳台服',
}

/** 将数据源地区标识转换为玩家可见的服务器名称。 */
export function formatRegion(region?: string | null): string {
  if (!region) return '未提供'

  return REGION_LABELS[region] ?? '其他服务器'
}

function isPositiveNumber(value?: number | null): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.trunc(seconds))
  const minutes = Math.floor(total / 60)
  const remaining = total % 60

  return minutes > 0 ? `${minutes}分${remaining}秒` : `${remaining}秒`
}

/** 格式化深境螺旋进度。 */
export function formatAbyssProgress(
  floor?: number | null,
  chamber?: number | null,
  stars?: number | null,
): string {
  const parts: string[] = []

  if (isPositiveNumber(floor)) {
    parts.push(isPositiveNumber(chamber) ? `第 ${floor} 层第 ${chamber} 间` : `第 ${floor} 层`)
  } else if (isPositiveNumber(chamber)) {
    parts.push(`第 ${chamber} 间`)
  }

  if (isPositiveNumber(stars)) parts.push(`${stars} 星`)

  return parts.join(' · ') || '未提供'
}

/** 格式化幻想真境剧诗进度。 */
export function formatTheaterProgress(act?: number | null, stars?: number | null): string {
  const parts: string[] = []

  if (isPositiveNumber(act)) parts.push(`第 ${act} 幕`)
  if (isPositiveNumber(stars)) parts.push(`${stars} 星`)

  return parts.join(' · ') || '未提供'
}

/** 格式化幽境危战进度。 */
export function formatStygianProgress(
  difficulty?: number | null,
  seconds?: number | null,
  score?: number | null,
): string {
  const parts: string[] = []

  if (isPositiveNumber(difficulty)) parts.push(`难度 ${difficulty}`)
  if (isPositiveNumber(seconds)) parts.push(`用时 ${formatDuration(seconds)}`)
  if (typeof score === 'number' && Number.isFinite(score) && score >= 0) {
    parts.push(`积分 ${score}`)
  }

  return parts.join(' · ') || '未提供'
}

/** 格式化满好感角色数量。 */
export function formatFriendshipCount(count?: number | null): string {
  if (typeof count !== 'number' || !Number.isFinite(count) || count < 0) return '未提供'

  return `${Math.trunc(count)} 名`
}

/** 签名缺失时展示玩家可理解的占位文本。 */
export function formatSignature(signature?: string | null): string {
  return signature?.trim() ? signature : '未填写签名'
}
