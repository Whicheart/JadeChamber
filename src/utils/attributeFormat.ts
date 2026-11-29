/** 基础属性与突破属性的数值格式化。 */

/** 基础属性数值：保留 1 位小数并去掉末尾的 .0。 */
export function formatAttributeValue(value: number): string {
  if (!Number.isFinite(value)) return ''

  return String(Number(value.toFixed(1)))
}

/**
 * 突破属性数值：元素精通为原始数值，其余属性为比例（乘 100 显示百分比）。
 * 零值分别显示 0 / 0%。
 */
export function formatAscensionValue(name: string | undefined, value: number): string {
  if (!Number.isFinite(value)) return ''

  if (name === '元素精通') {
    return String(Number(value.toFixed(1)))
  }

  return `${Number((value * 100).toFixed(1))}%`
}
