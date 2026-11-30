import { describe, expect, it } from 'vitest'

import { formatAscensionValue, formatAttributeValue } from '../utils/attributeFormat'
import { collectMaterials, mergeMaterials, type MaterialLevel } from '../utils/material'

const breakthroughLevels: MaterialLevel[] = [
  { level: 40, moraCost: 20000, costItems: [{ id: 1, name: '甲', count: 1 }] },
  { level: 50, moraCost: 40000, costItems: [{ id: 2, name: '乙', count: 2 }] },
  { level: 60, moraCost: 60000, costItems: [{ id: 1, name: '甲', count: 3 }] },
]

describe('collectMaterials', () => {
  it('collects levels in (from, to]', () => {
    const items = mergeMaterials([collectMaterials(breakthroughLevels, 1, 60)], 'breakthrough')

    expect(items.find((item) => item.id === 1)?.count).toBe(4)
    expect(items.find((item) => item.id === 2)?.count).toBe(2)
    expect(items.find((item) => item.name === '摩拉')?.count).toBe(120000)
  })

  it('only collects the crossed levels', () => {
    const items = mergeMaterials([collectMaterials(breakthroughLevels, 40, 60)], 'breakthrough')

    expect(items.find((item) => item.id === 1)?.count).toBe(3)
    expect(items.find((item) => item.id === 2)?.count).toBe(2)
  })

  it('returns an empty list when from >= to', () => {
    expect(collectMaterials(breakthroughLevels, 60, 60)).toEqual([])
    expect(collectMaterials(breakthroughLevels, 70, 60)).toEqual([])
  })
})

describe('mergeMaterials', () => {
  it('merges counts by id and mora by name', () => {
    const merged = mergeMaterials(
      [
        [
          { id: 1, name: '甲', count: 1 },
          { name: '摩拉', iconName: 'UI_ItemIcon_202', count: 20000 },
        ],
        [
          { id: 1, name: '甲', count: 2 },
          { name: '摩拉', iconName: 'UI_ItemIcon_202', count: 40000 },
        ],
      ],
      'breakthrough',
    )

    expect(merged).toHaveLength(2)
    expect(merged.find((item) => item.id === 1)?.count).toBe(3)
    expect(merged.find((item) => item.name === '摩拉')?.count).toBe(60000)
  })

  it('sorts by category then id and puts mora last', () => {
    const merged = mergeMaterials(
      [
        [
          { id: 104141, name: '碎屑', count: 1 },
          { id: 104144, name: '紫晶', count: 1 },
          { name: '摩拉', iconName: 'UI_ItemIcon_202', count: 1 },
          { id: 101274, name: '凝液', count: 1 },
          { id: 113093, name: '新芽', count: 1 },
        ],
      ],
      'breakthrough',
    )

    expect(merged.map((item) => item.id)).toEqual([104144, 104141, 113093, 101274, undefined])
    expect(merged[merged.length - 1]?.name).toBe('摩拉')
  })

  it('sorts breakthrough materials by category then id', () => {
    const merged = mergeMaterials(
      [
        [
          { id: 112149, name: '嵌合种', count: 1 },
          { id: 100057, name: '蒲公英籽', count: 1 },
          { id: 113001, name: '飓风之种', count: 1 },
          { id: 104141, name: '碎屑', count: 1 },
          { name: '摩拉', count: 1 },
        ],
      ],
      'breakthrough',
    )

    expect(merged.map((item) => item.id)).toEqual([104141, 113001, 100057, 112149, undefined])
  })

  it('sorts talent materials by category then id', () => {
    const merged = mergeMaterials(
      [
        [
          { id: 113003, name: '东风之翎', count: 1 },
          { id: 104319, name: '智识之冕', count: 1 },
          { id: 112005, name: '面具', count: 1 },
          { id: 104365, name: '教导', count: 1 },
          { name: '摩拉', count: 1 },
        ],
      ],
      'talent',
    )

    expect(merged.map((item) => item.id)).toEqual([104365, 112005, 113003, 104319, undefined])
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
