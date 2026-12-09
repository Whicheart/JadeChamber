import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import ReliquaryPropRankSection from '../components/ReliquaryPropRankSection.vue'
import type { RankLevel } from '../types'

const hpValues = Array.from({ length: 21 }, (_, index) => 717 + index * 203)

function createRankLevel(rank: number): RankLevel {
  return {
    rankLevel: rank,
    mainProps: [{ propType: 'FIGHT_PROP_HP', values: hpValues }],
    appendProps: [{ propType: 'FIGHT_PROP_HP', values: [209.13, 239, 268.88, 298.75] }],
  }
}

const rankLevels = [1, 2, 3, 4, 5].map(createRankLevel)

function optionByText(wrapper: ReturnType<typeof mount>, text: string) {
  const option = wrapper
    .findAll('.reliquary-prop-rank__option')
    .find((button) => button.text() === text)

  if (!option) throw new Error(`未找到选项：${text}`)

  return option
}

describe('ReliquaryPropRankSection', () => {
  it('defaults to the set rank and clips the level columns', () => {
    const wrapper = mount(ReliquaryPropRankSection, {
      props: { rankLevels, defaultRank: 4 },
    })

    expect(wrapper.get('.reliquary-prop-rank__group:first-child .is-active').text()).toBe('4 星')
    expect(wrapper.findAll('thead')[0]?.findAll('th')).toHaveLength(18)
  })

  it('switches both tables when another rank is selected', async () => {
    const wrapper = mount(ReliquaryPropRankSection, {
      props: { rankLevels, defaultRank: 4 },
    })

    await optionByText(wrapper, '5 星').trigger('click')

    expect(wrapper.get('.reliquary-prop-rank__group:first-child .is-active').text()).toBe('5 星')
    expect(wrapper.findAll('thead')[0]?.findAll('th')).toHaveLength(22)
  })

  it('switches value precision with the toggle', async () => {
    const wrapper = mount(ReliquaryPropRankSection, {
      props: { rankLevels, defaultRank: 5 },
    })

    expect(wrapper.text()).toContain('简略')
    expect(wrapper.text()).not.toContain('717.0')

    await wrapper.get('input[type="checkbox"]').setValue(true)

    expect(wrapper.text()).toContain('详细')
    expect(wrapper.text()).toContain('717.0')
    expect(wrapper.text()).toContain('209.13')
  })

  it('highlights the row, column and headers of a clicked cell', async () => {
    const wrapper = mount(ReliquaryPropRankSection, {
      props: { rankLevels, defaultRank: 5 },
    })

    const firstRow = wrapper.findAll('tbody')[0]!.findAll('tr')[0]!
    const cells = firstRow.findAll('td')

    await cells[2]!.trigger('click')

    expect(cells[2]!.classes()).toContain('is-cross')
    expect(cells[0]!.classes()).toContain('is-dim-row')
    expect(cells[0]!.classes()).not.toContain('is-cross')
    expect(firstRow.find('th').classes()).toContain('is-head-row')
    expect(wrapper.findAll('thead')[0]!.findAll('th')[3]!.classes()).toContain('is-head-col')

    await cells[2]!.trigger('click')

    expect(cells[2]!.classes()).not.toContain('is-cross')
    expect(firstRow.find('th').classes()).not.toContain('is-head-row')
  })

  it('highlights on pointer hover and clears on pointer leave', async () => {
    const wrapper = mount(ReliquaryPropRankSection, {
      props: { rankLevels, defaultRank: 5 },
    })

    const scroll = wrapper.findAll('.reliquary-prop-rank__scroll')[0]!
    const cells = wrapper.findAll('tbody')[0]!.findAll('tr')[0]!.findAll('td')

    await cells[1]!.trigger('pointerenter')

    expect(cells[1]!.classes()).toContain('is-cross')

    await scroll.trigger('pointerleave')

    expect(cells[1]!.classes()).not.toContain('is-cross')
  })

  it('falls back to the first available rank when the set rank is missing', () => {
    const wrapper = mount(ReliquaryPropRankSection, {
      props: { rankLevels: [createRankLevel(3), createRankLevel(5)], defaultRank: 1 },
    })

    expect(wrapper.get('.reliquary-prop-rank__group:first-child .is-active').text()).toBe('3 星')
  })

  it('shows an empty state without rank data', () => {
    const wrapper = mount(ReliquaryPropRankSection, { props: { rankLevels: [] } })

    expect(wrapper.text()).toContain('暂无词条档位数据')
  })

  it('keeps unknown prop types readable', () => {
    const wrapper = mount(ReliquaryPropRankSection, {
      props: {
        rankLevels: [
          {
            rankLevel: 5,
            mainProps: [{ propType: 'FIGHT_PROP_UNKNOWN', values: [1] }],
            appendProps: [],
          },
        ],
      },
    })

    expect(wrapper.text()).toContain('FIGHT_PROP_UNKNOWN')
  })
})
