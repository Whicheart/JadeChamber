import { describe, it, expect } from 'vitest'

import { formatRichText, renderParamDesc } from '../utils/richText'

describe('formatRichText', () => {
  it('converts literal backslash-n into line breaks', () => {
    expect(formatRichText('第一段\\n第二段')).toBe('第一段<br>第二段')
  })

  it('converts real newlines into line breaks', () => {
    expect(formatRichText('第一段\n第二段')).toBe('第一段<br>第二段')
  })

  it('keeps allowed italic markers', () => {
    expect(formatRichText('<i>台词</i>')).toContain('<i>台词</i>')
  })

  it('escapes other html', () => {
    expect(formatRichText('<script>alert(1)</script>')).not.toContain('<script>')
  })
})

describe('renderParamDesc', () => {
  it('formats F1P as one-decimal percent', () => {
    expect(renderParamDesc('x|{param1:F1P}', [0.5]).value).toBe('50.0%')
  })

  it('formats F2 as two-decimal number', () => {
    expect(renderParamDesc('x|{param1:F2}', [3.14159]).value).toBe('3.14')
  })

  it('formats I as integer', () => {
    expect(renderParamDesc('x|{param1:I}', [60]).value).toBe('60')
  })

  it('formats P as integer percent', () => {
    expect(renderParamDesc('x|{param1:P}', [1.136335]).value).toBe('114%')
  })

  it('replaces placeholders with formatted values', () => {
    expect(renderParamDesc('一段伤害|{param1:F1P}', [0.5])).toEqual({
      label: '一段伤害',
      value: '50.0%',
    })
  })
})
