import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import AttributePanel from '../components/AttributePanel.vue'

const items = [
  { label: '生命值', value: '1000' },
  { label: '元素精通', value: '120' },
]

describe('AttributePanel', () => {
  it('renders the provided attribute items', () => {
    const wrapper = mount(AttributePanel, {
      props: { items, level: 50 },
    })

    expect(wrapper.findAll('dt').map((item) => item.text())).toEqual(['生命值', '元素精通'])
    expect(wrapper.findAll('dd').map((item) => item.text())).toEqual(['1000', '120'])
    expect((wrapper.get('input[type="range"]').element as HTMLInputElement).value).toBe('50')
  })

  it('updates level through v-model', async () => {
    const wrapper = mount(AttributePanel, {
      props: { items },
    })

    const input = wrapper.get('input[type="range"]')
    expect((input.element as HTMLInputElement).value).toBe('90')

    await input.setValue(80)

    expect(wrapper.emitted('update:level')?.[0]).toEqual([80])
  })
})
