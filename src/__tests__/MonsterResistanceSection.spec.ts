import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import MonsterResistanceSection from '../components/MonsterResistanceSection.vue'

const items = [
  { label: '火元素抗性', value: '10%' },
  { label: '物理抗性', value: '—' },
]

describe('MonsterResistanceSection', () => {
  it('renders every resistance row', () => {
    const wrapper = mount(MonsterResistanceSection, { props: { items } })

    expect(wrapper.findAll('.monster-resistance__item')).toHaveLength(2)
    expect(wrapper.text()).toContain('火元素抗性')
    expect(wrapper.text()).toContain('10%')
    expect(wrapper.text()).toContain('—')
  })

  it('renders nothing without items', () => {
    const wrapper = mount(MonsterResistanceSection, { props: { items: [] } })

    expect(wrapper.find('.monster-resistance').exists()).toBe(false)
  })
})
