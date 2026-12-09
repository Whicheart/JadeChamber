import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import ReliquaryPartCard from '../components/ReliquaryPartCard.vue'

const part = {
  id: 48442,
  name: '熔铸者的揣度',
  desc: '他知晓人心的冷暖。',
  iconName: 'UI_RelicIcon_15048_4',
  story: ['故事第一段', '', '故事第二段'],
}

describe('ReliquaryPartCard', () => {
  it('shows the name and slot label while the story stays collapsed', () => {
    const wrapper = mount(ReliquaryPartCard, {
      props: { part, slotLabel: '生之花' },
    })

    expect(wrapper.text()).toContain('熔铸者的揣度')
    expect(wrapper.text()).toContain('生之花')
    expect(wrapper.text()).toContain('展开')
    expect(wrapper.text()).not.toContain('故事第一段')
  })

  it('expands and collapses the description and story', async () => {
    const wrapper = mount(ReliquaryPartCard, { props: { part } })

    await wrapper.get('.reliquary-part__toggle').trigger('click')

    expect(wrapper.text()).toContain('他知晓人心的冷暖。')
    expect(wrapper.text()).toContain('故事第一段')
    expect(wrapper.text()).toContain('故事第二段')
    expect(wrapper.text()).toContain('收起')

    await wrapper.get('.reliquary-part__toggle').trigger('click')

    expect(wrapper.text()).not.toContain('故事第一段')
    expect(wrapper.text()).toContain('展开')
  })

  it('falls back to a text placeholder when the icon fails to load', async () => {
    const wrapper = mount(ReliquaryPartCard, { props: { part } })

    await wrapper.get('img').trigger('error')

    expect(wrapper.get('.reliquary-part__icon--placeholder').text()).toBe('熔')
  })
})
