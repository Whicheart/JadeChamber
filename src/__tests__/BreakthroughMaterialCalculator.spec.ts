import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BreakthroughMaterialCalculator from '../components/BreakthroughMaterialCalculator.vue'
import type { LevelUpMaterial } from '../types'
import { buildBreakthroughStages } from '../utils/material'

const levels: LevelUpMaterial[] = [
  {
    promoteLevel: 1,
    unlockMaxLevel: 40,
    moraCost: 20000,
    costItems: [{ id: 1, name: '甲', count: 1 }],
  },
  {
    promoteLevel: 2,
    unlockMaxLevel: 50,
    moraCost: 40000,
    costItems: [{ id: 2, name: '乙', count: 1 }],
  },
  {
    promoteLevel: 3,
    unlockMaxLevel: 60,
    moraCost: 60000,
    costItems: [{ id: 3, name: '丙', count: 1 }],
  },
  {
    promoteLevel: 4,
    unlockMaxLevel: 70,
    moraCost: 80000,
    costItems: [{ id: 4, name: '丁', count: 1 }],
  },
  {
    promoteLevel: 5,
    unlockMaxLevel: 80,
    moraCost: 100000,
    costItems: [{ id: 5, name: '戊', count: 1 }],
  },
  {
    promoteLevel: 6,
    unlockMaxLevel: 90,
    moraCost: 120000,
    costItems: [{ id: 6, name: '己', count: 1 }],
  },
]

const stages = buildBreakthroughStages(levels)

function mountCalculator() {
  return mount(BreakthroughMaterialCalculator, {
    props: { title: '突破材料', stages },
  })
}

function numberInputs(wrapper: ReturnType<typeof mountCalculator>) {
  return wrapper.findAll('input[type="number"]')
}

function checkboxes(wrapper: ReturnType<typeof mountCalculator>) {
  return wrapper.findAll('input[type="checkbox"]')
}

describe('BreakthroughMaterialCalculator', () => {
  it('calculates the full 1-90 range by default', () => {
    const wrapper = mountCalculator()

    expect(wrapper.text()).toContain('突破材料')
    expect((numberInputs(wrapper)[0]?.element as HTMLInputElement).value).toBe('1')
    expect((numberInputs(wrapper)[1]?.element as HTMLInputElement).value).toBe('90')
    expect(wrapper.findAll('.material-list__item')).toHaveLength(7)
    expect((checkboxes(wrapper)[0]?.element as HTMLInputElement).checked).toBe(false)
    expect((checkboxes(wrapper)[1]?.element as HTMLInputElement).checked).toBe(true)
    expect(checkboxes(wrapper)[0]?.attributes('disabled')).toBeDefined()
    expect(checkboxes(wrapper)[1]?.attributes('disabled')).toBeDefined()
  })

  it('handles the four 20-40 combinations and the same-level case', async () => {
    const wrapper = mountCalculator()
    const [initialInput, targetInput] = numberInputs(wrapper)

    await initialInput?.setValue(20)
    await targetInput?.setValue(40)
    await nextTick()

    expect(checkboxes(wrapper)[0]?.attributes('disabled')).toBeUndefined()
    expect(checkboxes(wrapper)[1]?.attributes('disabled')).toBeUndefined()
    expect((checkboxes(wrapper)[0]?.element as HTMLInputElement).checked).toBe(false)
    expect((checkboxes(wrapper)[1]?.element as HTMLInputElement).checked).toBe(false)
    expect(wrapper.findAll('.material-list__item')).toHaveLength(2)

    await checkboxes(wrapper)[0]?.setValue(true)
    await nextTick()

    expect(wrapper.findAll('.material-list__item')).toHaveLength(0)
    expect(wrapper.get('.breakthrough-calculator__empty').text()).toBe('当前区间无需材料')

    await checkboxes(wrapper)[0]?.setValue(false)
    await checkboxes(wrapper)[1]?.setValue(true)
    await nextTick()

    expect(wrapper.findAll('.material-list__item')).toHaveLength(3)

    await checkboxes(wrapper)[0]?.setValue(true)
    await nextTick()

    expect(wrapper.findAll('.material-list__item')).toHaveLength(2)
  })

  it('handles the same-level 20 before/after case', async () => {
    const wrapper = mountCalculator()
    const [initialInput, targetInput] = numberInputs(wrapper)

    await initialInput?.setValue(20)
    await targetInput?.setValue(20)
    await nextTick()

    expect((checkboxes(wrapper)[0]?.element as HTMLInputElement).checked).toBe(false)
    expect((checkboxes(wrapper)[1]?.element as HTMLInputElement).checked).toBe(false)
    expect(wrapper.findAll('.material-list__item')).toHaveLength(0)

    await checkboxes(wrapper)[1]?.setValue(true)
    await nextTick()

    expect(wrapper.findAll('.material-list__item')).toHaveLength(2)

    await checkboxes(wrapper)[0]?.setValue(true)
    await nextTick()

    expect(wrapper.findAll('.material-list__item')).toHaveLength(0)
  })

  it('clamps the target back to the initial state when it is lower', async () => {
    const wrapper = mountCalculator()
    const [initialInput, targetInput] = numberInputs(wrapper)

    await initialInput?.setValue(40)
    await nextTick()
    await checkboxes(wrapper)[0]?.setValue(true)
    await nextTick()
    await targetInput?.setValue(20)
    await nextTick()

    expect((numberInputs(wrapper)[1]?.element as HTMLInputElement).value).toBe('40')
    expect((checkboxes(wrapper)[1]?.element as HTMLInputElement).checked).toBe(true)
    expect(wrapper.findAll('.material-list__item')).toHaveLength(0)
  })

  it('disables the checkbox at non-trigger levels', async () => {
    const wrapper = mountCalculator()

    await numberInputs(wrapper)[0]?.setValue(30)
    await nextTick()

    expect(checkboxes(wrapper)[0]?.attributes('disabled')).toBeDefined()
    expect((checkboxes(wrapper)[0]?.element as HTMLInputElement).checked).toBe(true)
  })
})
