import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import WeaponAffixSection from '../components/WeaponAffixSection.vue'

describe('WeaponAffixSection', () => {
  it('shows the first refinement description by default', () => {
    const wrapper = mount(WeaponAffixSection, {
      props: {
        name: '测试特效',
        descriptions: ['一', '二', '三', '四', '五'],
      },
    })

    expect(wrapper.findAll('.weapon-affix__rank')).toHaveLength(5)
    expect(wrapper.get('.weapon-affix__text').text()).toBe('一')
    expect(wrapper.get('.weapon-affix__rank').classes()).toContain('is-active')
  })

  it('switches to another refinement description', async () => {
    const wrapper = mount(WeaponAffixSection, {
      props: {
        descriptions: ['一', '二', '三', '四', '五'],
      },
    })

    await wrapper.findAll('.weapon-affix__rank')[4]?.trigger('click')

    expect(wrapper.get('.weapon-affix__text').text()).toBe('五')
    expect(wrapper.findAll('.weapon-affix__rank')[4]?.classes()).toContain('is-active')
  })

  it('renders at most five buttons when fewer descriptions exist', () => {
    const wrapper = mount(WeaponAffixSection, {
      props: {
        descriptions: ['一', '二'],
      },
    })

    expect(wrapper.findAll('.weapon-affix__rank')).toHaveLength(2)
  })

  it('formats rich text in the description', () => {
    const wrapper = mount(WeaponAffixSection, {
      props: {
        descriptions: ['<i>强调</i>'],
      },
    })

    expect(wrapper.get('.weapon-affix__text').html()).toContain('<i>强调</i>')
  })
})
