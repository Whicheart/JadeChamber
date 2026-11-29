/**
 * 技能文本处理：描述富文本与参数占位替换。
 * 描述中的标记来自后端数据：<color=#RRGGBB>…</color>、{LINK#…}…{/LINK}、字面 \n。
 */

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * 转换技能描述：颜色标记转带色 span，LINK 标记保留文字并加样式，换行转 <br>。
 * 先转义原始 HTML，避免后端文本中的标签被浏览器执行；<i> 为数据中允许的斜体标记。
 */
export function formatRichText(text?: string): string {
  if (!text) return ''

  return escapeHtml(text)
    .replace(
      /&lt;color=#([0-9a-fA-F]{6,8})&gt;/g,
      '<span class="skill-text__color" style="color: #$1">',
    )
    .replace(/&lt;\/color&gt;/g, '</span>')
    .replace(/\{LINK#[^}]*\}/g, '<span class="skill-text__link">')
    .replace(/\{\/LINK\}/g, '</span>')
    .replace(/&lt;i&gt;/g, '<i>')
    .replace(/&lt;\/i&gt;/g, '</i>')
    .replace(/\\n/g, '<br>')
    .replace(/\r?\n/g, '<br>')
}

/** 按 F1P/F2P（百分比）、F1/F2（数值）、I（整数）、P（整数百分比）格式显示参数值。 */
function formatParamValue(value: number | undefined, format: string): string {
  if (value === undefined || Number.isNaN(value)) return ''

  if (format === 'I') return String(Math.round(value))
  if (format === 'P') return `${Math.round(value * 100)}%`

  const match = /^F(\d)(P?)$/.exec(format)
  if (!match) return String(value)

  const digits = Number(match[1])
  const percent = match[2] === 'P'
  const result = percent ? value * 100 : value

  return `${result.toFixed(digits)}${percent ? '%' : ''}`
}

export interface ParamDescLine {
  label: string
  value: string
}

/** 解析 paramDescList 的一条模板，例如「一段伤害|{param1:F1P}」。 */
export function renderParamDesc(template: string, paramList: number[] = []): ParamDescLine {
  const [label = '', rawValue = ''] = template.split('|')

  const value = rawValue.replace(
    /\{param(\d+):([^}]+)\}/g,
    (_match, index: string, format: string) =>
      formatParamValue(paramList[Number(index) - 1], format),
  )

  return { label, value }
}
