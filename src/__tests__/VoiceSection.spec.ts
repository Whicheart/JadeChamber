import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'

import VoiceSection from '../components/VoiceSection.vue'

const dailies = [{ title: '初次见面…', tips: [], text: '你好' }]
const battles = [{ title: '元素战技·其一', tips: [], text: '交给你了。' }]

describe('VoiceSection', () => {
  it('默认显示日常语音', () => {
    const wrapper = mount(VoiceSection, { props: { dailies, battles } })

    expect(wrapper.text()).toContain('初次见面…')
    expect(wrapper.text()).not.toContain('元素战技·其一')
  })

  it('切换到战斗语音后显示战斗条目', async () => {
    const wrapper = mount(VoiceSection, { props: { dailies, battles } })

    await wrapper.get('.voice-section__tab:nth-child(2)').trigger('click')

    expect(wrapper.text()).toContain('元素战技·其一')
  })
})
