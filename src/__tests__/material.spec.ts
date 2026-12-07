import { describe, expect, it } from 'vitest'

import { formatAscensionValue, formatAttributeValue } from '../utils/attributeFormat'
import { collectTalentMaterials, mergeMaterials, type MaterialLevel } from '../utils/material'

const talentLevels: MaterialLevel[] = [
  { level: 4, moraCost: 20000, costItems: [{ id: 1, name: '甲', count: 1 }] },
  { level: 5, moraCost: 40000, costItems: [{ id: 2, name: '乙', count: 2 }] },
  { level: 6, moraCost: 60000, costItems: [{ id: 1, name: '甲', count: 3 }] },
]

const talentAnchors = [{ id: 1, name: '甲', count: 1 }]

describe('collectTalentMaterials', () => {
  it('collects levels in (from, to]', () => {
    const items = mergeMaterials(collectTalentMaterials(talentLevels, 1, 6), talentAnchors)

    expect(items.find((item) => item.id === 1)?.count).toBe(4)
    expect(items.find((item) => item.id === 2)?.count).toBe(2)
    expect(items.find((item) => item.name === '摩拉')?.count).toBe(120000)
  })

  it('only collects the crossed levels', () => {
    const items = mergeMaterials(collectTalentMaterials(talentLevels, 4, 6), talentAnchors)

    expect(items.find((item) => item.id === 1)?.count).toBe(3)
    expect(items.find((item) => item.id === 2)?.count).toBe(2)
  })

  it('returns an empty list when from >= to', () => {
    expect(collectTalentMaterials(talentLevels, 6, 6)).toEqual([])
    expect(collectTalentMaterials(talentLevels, 7, 6)).toEqual([])
  })
})

describe('mergeMaterials', () => {
  it('merges counts by id and mora by name', () => {
    const merged = mergeMaterials(
      [
        { id: 1, name: '甲', count: 1 },
        { name: '摩拉', iconName: 'UI_ItemIcon_202', count: 20000 },
        { id: 1, name: '甲', count: 2 },
        { name: '摩拉', iconName: 'UI_ItemIcon_202', count: 40000 },
      ],
      [],
    )

    expect(merged).toHaveLength(2)
    expect(merged.find((item) => item.id === 1)?.count).toBe(3)
    expect(merged.find((item) => item.name === '摩拉')?.count).toBe(60000)
  })

  it('groups variants by the last-stage anchors and puts high quality first', () => {
    const anchors = [
      { id: 104164, name: '哀叙冰玉', count: 1 },
      { id: 113023, name: '恒常机关之心', count: 1 },
      { id: 101202, name: '绯樱绣球', count: 1 },
      { id: 112046, name: '名刀镡', count: 1 },
    ]
    const merged = mergeMaterials(
      [
        { id: 104161, name: '碎屑', count: 1 },
        { id: 104162, name: '断片', count: 1 },
        { id: 104164, name: '哀叙冰玉', count: 1 },
        { id: 113023, name: '恒常机关之心', count: 1 },
        { id: 101202, name: '绯樱绣球', count: 2 },
        { id: 112044, name: '破旧的刀镡', count: 1 },
        { id: 112046, name: '名刀镡', count: 1 },
        { name: '摩拉', count: 1 },
      ],
      anchors,
    )

    expect(merged.map((item) => item.id)).toEqual([
      104164,
      104162,
      104161,
      113023,
      101202,
      112046,
      112044,
      undefined,
    ])
  })

  it('uses the nearest higher anchor to separate families with the same prefix', () => {
    const anchors = [
      { id: 114052, name: '悠古弦音的终章', count: 1 },
      { id: 112088, name: '浊水的终章', count: 1 },
      { id: 112082, name: '异海的终章', count: 1 },
    ]
    const merged = mergeMaterials(
      [
        { id: 114049, name: '悠古弦音的余韵', count: 1 },
        { id: 112086, name: '浊水的余韵', count: 1 },
        { id: 112080, name: '异海的余韵', count: 1 },
      ],
      anchors,
    )

    expect(merged.map((item) => item.name)).toEqual(['悠古弦音的余韵', '浊水的余韵', '异海的余韵'])
  })

  it('puts materials without a matching anchor after the anchored families', () => {
    const anchors = [{ id: 104164, name: '哀叙冰玉', count: 1 }]
    const merged = mergeMaterials(
      [
        { id: 104161, name: '碎屑', count: 1 },
        { id: 200000, name: '未知材料', count: 1 },
      ],
      anchors,
    )

    expect(merged.map((item) => item.name)).toEqual(['碎屑', '未知材料'])
  })
})

describe('formatAscensionValue', () => {
  it('formats element mastery as a raw number', () => {
    expect(formatAscensionValue('元素精通', 96)).toBe('96')
    expect(formatAscensionValue('元素精通', 0)).toBe('0')
  })

  it('formats other stats as percentages', () => {
    expect(formatAscensionValue('暴击伤害', 0.384)).toBe('38.4%')
    expect(formatAscensionValue('暴击率', 0)).toBe('0%')
  })
})

describe('formatAttributeValue', () => {
  it('trims trailing zeros', () => {
    expect(formatAttributeValue(322.29)).toBe('322.3')
    expect(formatAttributeValue(100)).toBe('100')
  })
})
