import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import WeaponOverviewSection from '../components/WeaponOverviewSection.vue'
import type { WeaponBaseInfoResponse } from '../types'

function weapon(overrides: Partial<WeaponBaseInfoResponse> = {}): WeaponBaseInfoResponse {
  return {
    name: '测试武器',
    weaponType: 'WEAPON_BOW',
    rankLevel: 5,
    icon: 'UI_EquipIcon_Bow_Test',
    awakenIcon: 'UI_EquipIcon_Bow_Test_Awaken',
    desc: '武器描述',
    ...overrides,
  }
}

describe('WeaponOverviewSection', () => {
  it('uses the normal icon below level 40', () => {
    const wrapper = mount(WeaponOverviewSection, {
      props: { weapon: weapon(), level: 39 },
    })

    expect(wrapper.get('img').attributes('src')).toContain('UI_EquipIcon_Bow_Test.webp')
  })

  it('uses the awakened icon from level 40', () => {
    const wrapper = mount(WeaponOverviewSection, {
      props: { weapon: weapon(), level: 40 },
    })

    expect(wrapper.get('img').attributes('src')).toContain('UI_EquipIcon_Bow_Test_Awaken.webp')
  })

  it('falls back to the normal icon without an awakened icon', () => {
    const wrapper = mount(WeaponOverviewSection, {
      props: { weapon: weapon({ awakenIcon: undefined }), level: 90 },
    })

    expect(wrapper.get('img').attributes('src')).toContain('UI_EquipIcon_Bow_Test.webp')
  })

  it('shows the weapon name when the image fails', async () => {
    const wrapper = mount(WeaponOverviewSection, {
      props: { weapon: weapon(), level: 90 },
    })

    await wrapper.get('img').trigger('error')

    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.text()).toContain('测试武器')
  })
})
