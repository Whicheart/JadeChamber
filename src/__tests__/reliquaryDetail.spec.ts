import { describe, expect, it } from 'vitest'

import type { Contains } from '../types'
import {
  formatRankLevel,
  getRelicSlotLabel,
  pairRelicAffixes,
  parseRelicSlot,
  sortRelicParts,
} from '../utils/reliquaryDetail'

function part(name: string, iconName: string): Contains {
  return { name, iconName }
}

describe('parseRelicSlot', () => {
  it('maps icon suffixes to artifact slots', () => {
    expect(parseRelicSlot('UI_RelicIcon_15048_1')).toBe('goblet')
    expect(parseRelicSlot('UI_RelicIcon_15048_2')).toBe('plume')
    expect(parseRelicSlot('UI_RelicIcon_15048_3')).toBe('circlet')
    expect(parseRelicSlot('UI_RelicIcon_15048_4')).toBe('flower')
    expect(parseRelicSlot('UI_RelicIcon_15048_5')).toBe('sands')
  })

  it('returns undefined for unknown or missing icon names', () => {
    expect(parseRelicSlot(undefined)).toBeUndefined()
    expect(parseRelicSlot('')).toBeUndefined()
    expect(parseRelicSlot('UI_RelicIcon_15048')).toBeUndefined()
    expect(parseRelicSlot('UI_RelicIcon_15048_9')).toBeUndefined()
  })
})

describe('getRelicSlotLabel', () => {
  it('returns Chinese slot labels', () => {
    expect(getRelicSlotLabel('flower')).toBe('生之花')
    expect(getRelicSlotLabel('plume')).toBe('死之羽')
    expect(getRelicSlotLabel('sands')).toBe('时之沙')
    expect(getRelicSlotLabel('goblet')).toBe('空之杯')
    expect(getRelicSlotLabel('circlet')).toBe('理之冠')
  })

  it('returns an empty label when the slot is unknown', () => {
    expect(getRelicSlotLabel()).toBe('')
  })
})

describe('sortRelicParts', () => {
  it('orders parts by the fixed in-game slot order', () => {
    const parts = [
      part('杯', 'UI_RelicIcon_15048_1'),
      part('羽', 'UI_RelicIcon_15048_2'),
      part('冠', 'UI_RelicIcon_15048_3'),
      part('花', 'UI_RelicIcon_15048_4'),
      part('沙', 'UI_RelicIcon_15048_5'),
    ]

    expect(sortRelicParts(parts).map((item) => item.name)).toEqual(['花', '羽', '沙', '杯', '冠'])
  })

  it('keeps unrecognized parts at the end in their original order', () => {
    const parts = [
      part('未知一', 'UI_RelicIcon_15048_9'),
      part('花', 'UI_RelicIcon_15048_4'),
      part('未知二', 'UI_RelicIcon_15048_8'),
    ]

    expect(sortRelicParts(parts).map((item) => item.name)).toEqual(['花', '未知一', '未知二'])
  })

  it('keeps a single-part set unchanged', () => {
    const parts = [part('冠', 'UI_RelicIcon_15013_3')]

    expect(sortRelicParts(parts)).toEqual(parts)
  })
})

describe('pairRelicAffixes', () => {
  it('pairs piece counts with descriptions by index', () => {
    expect(pairRelicAffixes([2, 4], ['两件套效果', '四件套效果'])).toEqual([
      { count: 2, desc: '两件套效果' },
      { count: 4, desc: '四件套效果' },
    ])
  })

  it('uses the shorter array and skips empty descriptions', () => {
    expect(pairRelicAffixes([2, 4], ['两件套效果'])).toEqual([{ count: 2, desc: '两件套效果' }])
    expect(pairRelicAffixes([1], ['单件套效果'])).toEqual([{ count: 1, desc: '单件套效果' }])
    expect(pairRelicAffixes([2, 4], ['两件套效果', ''])).toEqual([{ count: 2, desc: '两件套效果' }])
  })

  it('returns an empty list when either side is missing', () => {
    expect(pairRelicAffixes(undefined, ['两件套效果'])).toEqual([])
    expect(pairRelicAffixes([2], undefined)).toEqual([])
    expect(pairRelicAffixes([], [])).toEqual([])
  })
})

describe('formatRankLevel', () => {
  it('formats positive star levels', () => {
    expect(formatRankLevel(5)).toBe('5 星')
    expect(formatRankLevel(3)).toBe('3 星')
  })

  it('skips missing or invalid star levels', () => {
    expect(formatRankLevel(undefined)).toBe('')
    expect(formatRankLevel(0)).toBe('')
    expect(formatRankLevel(-1)).toBe('')
  })
})
