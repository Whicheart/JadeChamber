import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import ReliquaryAffixSection from '../components/ReliquaryAffixSection.vue'

describe('ReliquaryAffixSection', () => {
  it('renders each set effect with its piece count', () => {
    const wrapper = mount(ReliquaryAffixSection, {
      props: {
        affixes: [
          { count: 2, desc: '火元素伤害提高 15%。' },
          { count: 4, desc: '四件套效果。' },
        ],
      },
    })

    expect(wrapper.findAll('.reliquary-affix__item')).toHaveLength(2)
    expect(wrapper.text()).toContain('2 件套')
    expect(wrapper.text()).toContain('火元素伤害提高 15%。')
    expect(wrapper.text()).toContain('4 件套')
    expect(wrapper.text()).toContain('四件套效果。')
  })

  it('renders nothing when there is no set effect', () => {
    const wrapper = mount(ReliquaryAffixSection, { props: { affixes: [] } })

    expect(wrapper.find('.reliquary-affix').exists()).toBe(false)
  })
})
