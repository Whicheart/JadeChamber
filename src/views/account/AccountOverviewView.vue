<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'

import { getOverview } from '../../api/account'
import { getAvatarList, getAvatarOutfits } from '../../api/avatar'
import CharacterCard from '../../components/CharacterCard.vue'
import { isUnboundUidError, useAccountStore } from '../../stores/account'
import type { AccountOverviewResponse, AvatarBrief, CharacterBrief, Outfit } from '../../types'
import {
  displayValue,
  formatAbyssProgress,
  formatFriendshipCount,
  formatRegion,
  formatSignature,
  formatStygianProgress,
  formatTheaterProgress,
} from '../../utils/accountFormat'
import {
  getCharacterCircleIcon,
  getNameCardInfo,
  getProfilePictureIcon,
} from '../../utils/accountImage'

interface ShowcaseCharacter extends CharacterBrief {
  description?: string
}

interface ShowcaseNameCard {
  key: string
  name: string
  imageUrl?: string
}

const store = useAccountStore()

const overview = ref<AccountOverviewResponse | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const avatarMap = ref<Record<number, AvatarBrief>>({})
const outfitMap = ref<Record<number, Outfit[]>>({})
const profileIconBroken = ref(false)
const nameCardBroken = ref(false)
const brokenNameCards = ref<Record<string, boolean>>({})

let requestSeq = 0
const pendingOutfits = new Set<number>()

const playerInfo = computed(() => overview.value?.playerInfo ?? null)
const profilePicture = computed(() => playerInfo.value?.profilePicture ?? null)
const profileDataAvailable = computed(
  () => Boolean(playerInfo.value) && overview.value?.profileUnavailable !== true,
)

function findOutfit(avatarId: number, costumeId: number): Outfit | undefined {
  return outfitMap.value[avatarId]?.find((outfit) => outfit.id === costumeId)
}

const profileIconUrl = computed(() => {
  const picture = profilePicture.value
  if (!picture) return undefined

  if (typeof picture.avatarId === 'number') {
    if (typeof picture.costumeId === 'number') {
      const outfit = findOutfit(picture.avatarId, picture.costumeId)
      const cardName = outfit?.costumeCardName ?? outfit?.avatarCardName
      if (cardName) return getCharacterCircleIcon(cardName)
    }

    return getCharacterCircleIcon(avatarMap.value[picture.avatarId]?.iconName)
  }

  if (typeof picture.id === 'number') {
    const mappedIcon = getProfilePictureIcon(picture.id)
    if (mappedIcon) return mappedIcon

    return getCharacterCircleIcon(avatarMap.value[picture.id]?.iconName)
  }

  return undefined
})

const profileInitial = computed(() => playerInfo.value?.nickname?.trim().slice(0, 1) || '旅')

const nameCardId = computed(() => {
  const info = playerInfo.value
  if (!info) return undefined

  return info.nameCardId ?? info.namecardId
})

const nameCard = computed(() => getNameCardInfo(nameCardId.value))

const showcaseCharacters = computed<ShowcaseCharacter[]>(() => {
  const result: ShowcaseCharacter[] = []

  for (const item of playerInfo.value?.showAvatarInfoList ?? []) {
    if (typeof item.avatarId !== 'number') continue

    const avatar = avatarMap.value[item.avatarId]
    let iconName = avatar?.iconName ?? null
    let description: string | undefined

    if (typeof item.costumeId === 'number') {
      const outfit = findOutfit(item.avatarId, item.costumeId)
      const cardName = outfit?.costumeCardName ?? outfit?.avatarCardName
      if (cardName) iconName = cardName
      if (outfit && !outfit.isDefault) description = outfit.name ?? undefined
    }

    result.push({
      avatarId: item.avatarId,
      name: avatar?.name ?? '未知角色',
      iconName,
      level: typeof item.level === 'number' ? item.level : null,
      description,
    })
  }

  return result
})

const showcaseNameCards = computed<ShowcaseNameCard[]>(() => {
  const ids = playerInfo.value?.showNameCardIdList ?? []

  return ids
    .filter((id): id is number => typeof id === 'number' && Number.isFinite(id))
    .map((id, index) => {
      const info = getNameCardInfo(id)

      return {
        key: `${id}-${index}`,
        name: info?.name ?? '未收录名片',
        imageUrl: info?.imageUrl,
      }
    })
})

const infoItems = computed(() => {
  const info = playerInfo.value
  if (!info) return []

  return [
    { label: '冒险等阶', value: displayValue(info.level) },
    { label: '世界等级', value: displayValue(info.worldLevel) },
    { label: '成就完成数', value: displayValue(info.finishAchievementNum) },
    {
      label: '满好感角色数',
      value: formatFriendshipCount(info.maxFriendshipCount ?? info.fetterCount),
    },
    {
      label: '深境螺旋',
      value: formatAbyssProgress(info.towerFloorIndex, info.towerLevelIndex, info.towerStarIndex),
    },
    {
      label: '幻想真境剧诗',
      value: formatTheaterProgress(info.theaterActIndex, info.theaterStarIndex),
    },
    {
      label: '幽境危战',
      value: formatStygianProgress(info.stygianIndex, info.stygianSeconds, info.stygianScore),
    },
  ]
})

function collectOutfitIds(result: AccountOverviewResponse): number[] {
  const ids = new Set<number>()
  const info = result.playerInfo
  if (!info) return []

  const picture = info.profilePicture
  if (picture && typeof picture.avatarId === 'number' && typeof picture.costumeId === 'number') {
    ids.add(picture.avatarId)
  }

  for (const item of info.showAvatarInfoList ?? []) {
    if (typeof item.avatarId === 'number' && typeof item.costumeId === 'number') {
      ids.add(item.avatarId)
    }
  }

  return [...ids]
}

function loadOutfits(ids: number[]): void {
  for (const id of ids) {
    if (!Number.isInteger(id) || id <= 0) continue
    if (outfitMap.value[id] || pendingOutfits.has(id)) continue

    pendingOutfits.add(id)
    getAvatarOutfits(id)
      .then((result) => {
        outfitMap.value = { ...outfitMap.value, [id]: result.outfits ?? [] }
      })
      .catch((err: unknown) => {
        console.error(`获取角色（${id}）衣装信息失败`, err)
        outfitMap.value = { ...outfitMap.value, [id]: [] }
      })
      .finally(() => {
        pendingOutfits.delete(id)
      })
  }
}

async function loadAvatarCatalog(): Promise<void> {
  try {
    const list = await getAvatarList()
    const map: Record<number, AvatarBrief> = {}

    for (const item of list) {
      if (typeof item.id === 'number') map[item.id] = item
    }

    avatarMap.value = map
  } catch (err) {
    console.error('获取角色列表失败', err)
  }
}

function markNameCardBroken(key: string): void {
  brokenNameCards.value = { ...brokenNameCards.value, [key]: true }
}

async function load() {
  const token = store.token
  const uid = store.currentUid
  const seq = ++requestSeq

  if (!token || uid === null) {
    overview.value = null
    loading.value = false
    error.value = null
    return
  }

  loading.value = true
  error.value = null

  try {
    const result = await getOverview(token, uid)
    if (seq !== requestSeq) return

    overview.value = result
    profileIconBroken.value = false
    nameCardBroken.value = false
    brokenNameCards.value = {}
    loadOutfits(collectOutfitIds(result))
  } catch (err) {
    if (seq !== requestSeq) return

    overview.value = null
    error.value = err instanceof Error ? err.message : '获取账号总览失败'

    if (isUnboundUidError(err)) {
      try {
        await store.syncAccountSummary()
      } catch (syncErr) {
        error.value = syncErr instanceof Error ? syncErr.message : '刷新账号信息失败'
      }
    }
  } finally {
    if (seq === requestSeq) loading.value = false
  }
}

watch(profileIconUrl, () => {
  profileIconBroken.value = false
})

watch(
  () => nameCard.value?.imageUrl,
  () => {
    nameCardBroken.value = false
  },
)

onMounted(() => {
  void loadAvatarCatalog()
})

watch(
  () => store.dataKey,
  () => void load(),
  { immediate: true },
)
</script>

<template>
  <section class="overview">
    <div v-if="store.currentUid === null" class="overview__empty">
      <p>当前账号还没有可查看的 UID。</p>
      <RouterLink class="overview__link" to="/account/bind?redirect=/account">绑定 UID</RouterLink>
    </div>

    <p v-else-if="loading" class="overview__state">加载中…</p>

    <p v-else-if="error" class="overview__state overview__state--error">{{ error }}</p>

    <template v-else-if="overview">
      <section class="overview__block">
        <h2 class="overview__title">玩家资料</h2>

        <p v-if="overview.profileUnavailable === true" class="overview__notice">
          该玩家暂未公开详细资料。
        </p>
        <p v-else-if="!playerInfo" class="overview__state overview__state--left">
          暂无玩家资料，可点击顶部“刷新当前 UID”获取。
        </p>

        <div v-if="profileDataAvailable" class="overview__hero">
          <img
            v-if="nameCard?.imageUrl && !nameCardBroken"
            class="overview__hero-bg"
            :src="nameCard.imageUrl"
            alt=""
            @error="nameCardBroken = true"
          />
          <div class="overview__hero-mask"></div>
          <div class="overview__hero-content">
            <span class="overview__avatar-frame">
              <img
                v-if="profileIconUrl && !profileIconBroken"
                class="overview__avatar"
                :src="profileIconUrl"
                alt=""
                @error="profileIconBroken = true"
              />
              <span v-else class="overview__avatar overview__avatar--placeholder">
                {{ profileInitial }}
              </span>
            </span>
            <div class="overview__hero-text">
              <div class="overview__hero-heading">
                <h3 class="overview__nickname">{{ displayValue(playerInfo?.nickname) }}</h3>
                <span v-if="store.currentUid !== null" class="overview__uid">
                  UID {{ store.currentUid }}
                </span>
              </div>
              <p class="overview__signature">{{ formatSignature(playerInfo?.signature) }}</p>
              <p v-if="nameCard" class="overview__namecard-label">名片 · {{ nameCard.name }}</p>
            </div>
          </div>
        </div>

        <dl class="overview__info">
          <div class="overview__info-item">
            <dt>服务器</dt>
            <dd>{{ formatRegion(overview.region) }}</dd>
          </div>
          <template v-if="profileDataAvailable">
            <div v-for="item in infoItems" :key="item.label" class="overview__info-item">
              <dt>{{ item.label }}</dt>
              <dd>{{ item.value }}</dd>
            </div>
          </template>
        </dl>
      </section>

      <template v-if="profileDataAvailable">
        <section class="overview__block">
          <h2 class="overview__title">角色展示</h2>
          <div v-if="showcaseCharacters.length" class="overview__showcase">
            <CharacterCard
              v-for="character in showcaseCharacters"
              :key="character.avatarId"
              :character="character"
              :description="character.description"
              :to="`/account/characters/${character.avatarId}`"
            />
          </div>
          <p v-else class="overview__state overview__state--left">暂未展示角色。</p>
        </section>

        <section class="overview__block">
          <h2 class="overview__title">名片展示</h2>
          <div v-if="showcaseNameCards.length" class="overview__namecards">
            <figure
              v-for="card in showcaseNameCards"
              :key="card.key"
              class="overview__namecard-item"
            >
              <div class="overview__namecard-media">
                <img
                  v-if="card.imageUrl && !brokenNameCards[card.key]"
                  class="overview__namecard-image"
                  :src="card.imageUrl"
                  alt=""
                  loading="lazy"
                  @error="markNameCardBroken(card.key)"
                />
                <span v-else class="overview__namecard-placeholder">名片</span>
              </div>
              <figcaption class="overview__namecard-name">{{ card.name }}</figcaption>
            </figure>
          </div>
          <p v-else class="overview__state overview__state--left">暂未展示名片。</p>
        </section>
      </template>

      <div class="overview__entries">
        <RouterLink class="overview__entry" to="/account/characters">
          <span class="overview__entry-title">角色练度</span>
        </RouterLink>
        <RouterLink class="overview__entry" to="/account/artifacts">
          <span class="overview__entry-title">圣遗物背包</span>
        </RouterLink>
      </div>
    </template>
  </section>
</template>

<style lang="scss" scoped>
@use '../../styles/variables' as *;

.overview {
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.overview__empty {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  align-items: flex-start;
  padding: $space-6;
  color: $color-text-secondary;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.overview__link {
  padding: $space-2 $space-5;
  color: $color-bg-base;
  font-size: $font-size-sm;
  background-color: $color-accent;
  border-radius: $radius-full;

  &:hover {
    background-color: $color-accent-strong;
  }

  &:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: 2px;
  }
}

.overview__state {
  padding: $space-6 0;
  color: $color-text-secondary;
  text-align: center;
}

.overview__state--left {
  padding: 0;
  text-align: left;
}

.overview__state--error {
  color: $color-danger;
}

.overview__block {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  padding: $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.overview__title {
  color: $color-text-primary;
  font-size: $font-size-base;
}

.overview__notice {
  padding: $space-2 $space-3;
  color: $color-warning;
  font-size: $font-size-sm;
  background-color: rgba(224, 182, 92, 0.1);
  border: 1px solid rgba(224, 182, 92, 0.3);
  border-radius: $radius-md;
}

.overview__hero {
  position: relative;
  display: flex;
  min-height: 176px;
  overflow: hidden;
  background: linear-gradient(135deg, rgba(211, 169, 92, 0.22), rgba(13, 21, 32, 0.92));
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.overview__hero-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.overview__hero-mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(13, 21, 32, 0.95) 0%,
    rgba(13, 21, 32, 0.72) 55%,
    rgba(13, 21, 32, 0.35) 100%
  );
}

.overview__hero-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: $space-4;
  align-items: center;
  width: 100%;
  padding: $space-4;
}

.overview__avatar-frame {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 84px;
  height: 84px;
  overflow: hidden;
  background-color: $color-bg-base;
  border: 2px solid rgba(211, 169, 92, 0.55);
  border-radius: $radius-full;
}

.overview__avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.overview__avatar--placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: $color-accent;
  font-size: $font-size-2xl;
}

.overview__hero-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: $space-2;
  min-width: 0;
}

.overview__hero-heading {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
  align-items: baseline;
}

.overview__nickname {
  color: $color-text-primary;
  font-size: $font-size-2xl;
  overflow-wrap: anywhere;
}

.overview__uid {
  color: $color-text-secondary;
  font-size: $font-size-xs;
}

.overview__signature {
  margin: 0;
  color: $color-text-secondary;
  font-size: $font-size-sm;
  line-height: var(--line-height-base);
  overflow-wrap: anywhere;
}

.overview__namecard-label {
  margin: 0;
  color: $color-accent;
  font-size: $font-size-xs;
  overflow-wrap: anywhere;
}

.overview__info {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: $space-3;
  margin: 0;
}

.overview__info-item {
  display: flex;
  flex-direction: column;
  gap: $space-1;
  min-width: 0;

  dt {
    color: $color-text-muted;
    font-size: $font-size-xs;
  }

  dd {
    margin: 0;
    color: $color-text-primary;
    font-size: $font-size-sm;
    overflow-wrap: anywhere;
  }
}

.overview__showcase {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: $space-3;
}

.overview__namecards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: $space-3;
}

.overview__namecard-item {
  display: flex;
  flex-direction: column;
  gap: $space-2;
  min-width: 0;
  margin: 0;
}

.overview__namecard-media {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 16 / 7;
  overflow: hidden;
  background: linear-gradient(135deg, rgba(211, 169, 92, 0.2), rgba(13, 21, 32, 0.9));
  border: 1px solid $color-border;
  border-radius: $radius-md;
}

.overview__namecard-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.overview__namecard-placeholder {
  color: $color-accent;
  font-size: $font-size-sm;
}

.overview__namecard-name {
  overflow: hidden;
  color: $color-text-secondary;
  font-size: $font-size-xs;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.overview__entries {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: $space-3;
}

.overview__entry {
  display: flex;
  flex-direction: column;
  gap: $space-2;
  padding: $space-4;
  color: inherit;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
  transition:
    border-color $transition-base,
    box-shadow $transition-base;

  &:hover {
    border-color: $color-accent;
    box-shadow: $shadow-glow;
  }

  &:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: 2px;
  }
}

.overview__entry-title {
  color: $color-text-primary;
  font-size: $font-size-base;
}

@media (prefers-reduced-motion: reduce) {
  .overview__entry {
    transition: none;
  }
}
</style>
