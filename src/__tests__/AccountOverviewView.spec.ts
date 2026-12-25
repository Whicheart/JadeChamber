import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getOverview } from '../api/account'
import { getAvatarList, getAvatarOutfits } from '../api/avatar'
import AccountOverviewView from '../views/account/AccountOverviewView.vue'
import type { AccountOverviewResponse, AvatarBrief, AvatarOutfitResponse } from '../types'

vi.mock('../api/account', () => ({
  getOverview: vi.fn(),
}))

vi.mock('../api/avatar', () => ({
  getAvatarList: vi.fn(),
  getAvatarOutfits: vi.fn(),
}))

vi.mock('../stores/account', () => ({
  isUnboundUidError: () => false,
  useAccountStore: () => ({
    token: 'session-token',
    currentUid: 618285856,
    dataKey: 'account:618285856',
    syncAccountSummary: vi.fn(),
  }),
}))

const overview: AccountOverviewResponse = {
  account: {
    accountId: 'account-id',
    defaultUid: 618285856,
    defaultUidNickname: 'Algoinde',
    boundUids: [{ uid: 618285856, nickname: 'Algoinde', isDefault: true }],
  },
  region: 'os_asia',
  playerInfo: {
    nickname: 'Algoinde',
    level: 57,
    signature: 'Meta rejected us. So we rejected the meta.',
    worldLevel: 8,
    nameCardId: 210003,
    finishAchievementNum: 458,
    towerFloorIndex: 12,
    towerLevelIndex: 3,
    towerStarIndex: 36,
    theaterActIndex: 10,
    theaterStarIndex: 10,
    stygianIndex: 3,
    stygianSeconds: 79,
    stygianScore: 2800,
    fetterCount: 33,
    showAvatarInfoList: [{ avatarId: 10000021, level: 90, costumeId: 202101 }],
    showNameCardIdList: [210003],
    profilePicture: { avatarId: 10000021, costumeId: 202101 },
  },
  profileUnavailable: false,
}

const avatars: AvatarBrief[] = [{ id: 10000021, name: '安柏', iconName: 'UI_AvatarIcon_Ambor' }]

const outfits: AvatarOutfitResponse = {
  id: 10000021,
  outfits: [
    {
      id: 202100,
      name: '「满分的侦察骑士」',
      isDefault: true,
      avatarCardName: 'UI_AvatarIcon_Ambor_Card',
    },
    {
      id: 202101,
      name: '100%侦察骑士',
      isDefault: false,
      avatarCardName: 'UI_AvatarIcon_Ambor_Card',
      costumeCardName: 'UI_AvatarIcon_AmborCostumeWic_Card',
    },
  ],
}

async function mountOverview() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/account/characters', component: { template: '<div />' } },
      { path: '/account/characters/:avatarId', component: { template: '<div />' } },
      { path: '/account/artifacts', component: { template: '<div />' } },
      { path: '/account/bind', component: { template: '<div />' } },
    ],
  })
  await router.push('/')
  await router.isReady()

  return mount(AccountOverviewView, {
    global: { plugins: [router] },
  })
}

describe('AccountOverviewView', () => {
  beforeEach(() => {
    vi.mocked(getOverview).mockResolvedValue(overview)
    vi.mocked(getAvatarList).mockResolvedValue(avatars)
    vi.mocked(getAvatarOutfits).mockResolvedValue(outfits)
  })

  it('renders all player progress, showcase and name card information', async () => {
    const wrapper = await mountOverview()
    await flushPromises()

    const text = wrapper.text()
    expect(text).toContain('亚服')
    expect(text).toContain('冒险等阶')
    expect(text).toContain('57')
    expect(text).toContain('满好感角色数')
    expect(text).toContain('33 名')
    expect(text).toContain('第 12 层第 3 间 · 36 星')
    expect(text).toContain('第 10 幕 · 10 星')
    expect(text).toContain('难度 3 · 用时 1分19秒 · 积分 2800')
    expect(text).toContain('名片 · 安柏·兔兔')
    expect(text).toContain('100%侦察骑士')
    expect(text).not.toContain('os_asia')
    expect(text).not.toContain('210003')
    expect(text).not.toContain('内容平台')
    expect(wrapper.findAll('.character-card')).toHaveLength(1)
    expect(wrapper.findAll('.overview__namecard-item')).toHaveLength(1)
  })

  it('shows an unavailable notice instead of placeholder player data', async () => {
    vi.mocked(getOverview).mockResolvedValue({
      ...overview,
      playerInfo: {
        nickname: '占位昵称',
        level: 1,
      },
      profileUnavailable: true,
    })

    const wrapper = await mountOverview()
    await flushPromises()

    expect(wrapper.text()).toContain('该玩家暂未公开详细资料。')
    expect(wrapper.text()).not.toContain('占位昵称')
    expect(wrapper.text()).toContain('亚服')
  })
})
