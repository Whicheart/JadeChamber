import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'

import StorySection from '../components/StorySection.vue'

const stories = [
  { title: '角色详细', tips: [], text: '第一行\\n第二行' },
  { title: '？？？', tips: ['好感等级达到6后开启'], text: null },
]

describe('StorySection', () => {
  it('渲染标题、tips 与换行文本', () => {
    const wrapper = mount(StorySection, { props: { stories } })

    expect(wrapper.text()).toContain('角色详细')
    expect(wrapper.text()).toContain('好感等级达到6后开启')
    expect(wrapper.html()).toContain('<br>')
  })

  it('空文本显示暂无内容', () => {
    const wrapper = mount(StorySection, { props: { stories } })

    expect(wrapper.text()).toContain('暂无内容')
  })
})
