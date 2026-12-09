import type { AttributeItem, MonsterBaseInfoResponse } from '../types'

/** 怪物属性数组的等级上限。 */
export const MONSTER_MAX_LEVEL = 200

type ResistanceKey =
  | 'fireSubHurt'
  | 'waterSubHurt'
  | 'iceSubHurt'
  | 'elecSubHurt'
  | 'windSubHurt'
  | 'rockSubHurt'
  | 'grassSubHurt'
  | 'physicalSubHurt'

const RESISTANCES: Array<{ key: ResistanceKey; label: string }> = [
  { key: 'fireSubHurt', label: '火元素抗性' },
  { key: 'waterSubHurt', label: '水元素抗性' },
  { key: 'iceSubHurt', label: '冰元素抗性' },
  { key: 'elecSubHurt', label: '雷元素抗性' },
  { key: 'windSubHurt', label: '风元素抗性' },
  { key: 'rockSubHurt', label: '岩元素抗性' },
  { key: 'grassSubHurt', label: '草元素抗性' },
  { key: 'physicalSubHurt', label: '物理抗性' },
]

/** 按等级取数组值；等级从 1 开始，超出数组长度时返回 undefined。 */
export function getMonsterLevelValue(
  values: number[] | undefined,
  level: number,
): number | undefined {
  if (!values?.length) return undefined

  const index = Math.min(Math.max(1, Math.round(level)), MONSTER_MAX_LEVEL) - 1

  return values[index]
}

/** 数值四舍五入取整；缺失或非法值显示破折号。 */
export function formatMonsterValue(value: number | undefined): string {
  return value == null || !Number.isFinite(value) ? '—' : String(Math.round(value))
}

/** 当前等级的生命值、攻击力、防御力。 */
export function buildMonsterAttributeItems(
  monster: MonsterBaseInfoResponse | null | undefined,
  level: number,
): AttributeItem[] {
  return [
    { label: '生命值', value: formatMonsterValue(getMonsterLevelValue(monster?.hp, level)) },
    { label: '攻击力', value: formatMonsterValue(getMonsterLevelValue(monster?.attack, level)) },
    { label: '防御力', value: formatMonsterValue(getMonsterLevelValue(monster?.defense, level)) },
  ]
}

/** 抗性按百分比展示，保留 1 位小数并去掉末尾 0；缺失显示破折号。 */
export function formatResistance(value: number | undefined): string {
  if (value == null || !Number.isFinite(value)) return '—'

  return `${Number((value * 100).toFixed(1))}%`
}

/** 八项抗性。 */
export function buildMonsterResistanceItems(
  monster: MonsterBaseInfoResponse | null | undefined,
): Array<{ label: string; value: string }> {
  return RESISTANCES.map(({ key, label }) => ({
    label,
    value: formatResistance(monster?.[key]),
  }))
}

/** 描述按换行拆成段落；兼容字面 \n 与真实换行，去掉空段。 */
export function splitMonsterDescription(description?: string[]): string[] {
  if (!description?.length) return []

  return description
    .flatMap((text) => text.split(/\\n|\r?\n/))
    .map((text) => text.trim())
    .filter((text) => text.length > 0)
}
