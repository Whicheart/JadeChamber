import type { AccountStatus, CharacterStat } from '../types'

/** 数据状态提示文案；正常状态返回空串。 */
export function formatStatus(status: AccountStatus | undefined): string {
  switch (status) {
    case 'OK':
      return ''
    case 'SHOWCASE_CLOSED':
      return '展示柜未公开或没有展示角色'
    case 'PARTIAL':
      return '部分数据缺失'
    default:
      return '暂无数据'
  }
}

/** 状态是否需要提示（非正常状态）。 */
export function hasStatusNotice(status: AccountStatus | undefined): boolean {
  return status !== 'OK'
}

/** 将 ISO 时间格式化为本地时间。 */
export function formatDateTime(value?: string): string {
  if (!value) return '—'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  const pad = (part: number) => String(part).padStart(2, '0')

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** 是否已到可刷新时间。 */
export function isRefreshReady(nextRefreshAt?: string, now = Date.now()): boolean {
  if (!nextRefreshAt) return true

  const time = new Date(nextRefreshAt).getTime()
  return Number.isNaN(time) || time <= now
}

/** 可刷新时间提示。 */
export function formatNextRefresh(nextRefreshAt?: string, now = Date.now()): string {
  if (isRefreshReady(nextRefreshAt, now)) return '现在可刷新'

  return `${formatDateTime(nextRefreshAt)} 后可刷新`
}

/** 面板数值：百分比保留一位小数，其余取整。 */
export function formatStatValue(stat?: CharacterStat): string {
  if (!stat || stat.value === undefined || stat.value === null) return '—'

  if (stat.percent) {
    return `${Math.round(stat.value * 10) / 10}%`
  }

  return String(Math.round(stat.value))
}

/** 属性拆分：基础值与加成值。 */
export function formatStatBreakdown(stat?: CharacterStat): string {
  if (!stat || (stat.baseValue === undefined && stat.bonusValue === undefined)) return ''

  const format = (value: number | undefined): string => {
    if (value === undefined) return '—'
    if (stat.percent) return `${Math.round(value * 10) / 10}%`
    return String(Math.round(value))
  }

  return `基础 ${format(stat.baseValue)} / 加成 ${format(stat.bonusValue)}`
}
