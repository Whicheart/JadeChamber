import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'

import ConstellationSection from '../components/ConstellationSection.vue'
import type { Constellation } from '../types'

const items: Constellation[] = [
  {
    id: 1,
    name: '缺位寻踪的观察者',
    desc: '基础描述',
    descExtra: '完整描述',
    iconName: 'UI_Talent_S_Mitya_01',
  },
  {
    id: 2,
    name: '惰性之外的沉寂物',
    desc: '只有基础描述',
    iconName: 'UI_Talent_S_Mitya_02',
  },
]

describe('ConstellationSection', () => {
  it('renders names and defaults to descExtra', () => {
    const wrapper = mount(ConstellationSection, { props: { constellations: items } })
    const firstCard = wrapper.get('.constellation-section__card')

    expect(wrapper.text()).toContain('缺位寻踪的观察者')
    expect(firstCard.text()).toContain('完整描述')
    expect(firstCard.text()).not.toContain('基础描述')
    expect(wrapper.text()).toContain('强化后')
  })

  it('toggles between desc and descExtra', async () => {
    const wrapper = mount(ConstellationSection, { props: { constellations: items } })

    await wrapper.get('.constellation-section__switch-button').trigger('click')

    expect(wrapper.text()).toContain('基础描述')
    expect(wrapper.text()).toContain('强化前')
  })

  it('emits retry when the error state is shown', async () => {
    const wrapper = mount(ConstellationSection, {
      props: { constellations: [], error: '加载失败' },
    })

    expect(wrapper.text()).toContain('加载失败')

    await wrapper.get('.constellation-section__retry').trigger('click')

    expect(wrapper.emitted('retry')).toHaveLength(1)
  })
})
