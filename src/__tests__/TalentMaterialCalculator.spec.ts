import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import TalentMaterialCalculator from '../components/TalentMaterialCalculator.vue'
import type { MaterialLevel } from '../utils/material'

const levels: MaterialLevel[] = [
  {
    level: 2,
    moraCost: 100,
    costItems: [
      { id: 104323, name: '教导', count: 1 },
      { id: 112044, name: '破旧的刀镡', count: 1 },
    ],
  },
  {
    level: 10,
    moraCost: 200,
    costItems: [
      { id: 104325, name: '哲学', count: 1 },
      { id: 112046, name: '名刀镡', count: 1 },
      { id: 113018, name: '血玉之枝', count: 1 },
      { id: 104319, name: '智识之冕', count: 1 },
    ],
  },
]

describe('TalentMaterialCalculator', () => {
  it('keeps the last-level family order and puts high quality first', () => {
    const wrapper = mount(TalentMaterialCalculator, {
      props: {
        sections: [{ label: '普通攻击', min: 1, max: 10, from: 1, to: 10 }],
        levels,
      },
    })
    const items = wrapper.findAll('.material-list__item')

    expect(items.map((item) => item.attributes('data-name'))).toEqual([
      '哲学',
      '教导',
      '名刀镡',
      '破旧的刀镡',
      '血玉之枝',
      '智识之冕',
      '摩拉',
    ])
    expect(items[items.length - 1]?.find('.material-list__count').text()).toBe('300')
  })
})
