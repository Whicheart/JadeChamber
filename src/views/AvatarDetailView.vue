<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import { getAvatarBaseInfo } from '../api/avatar'
import type { AvatarBaseInfoResponse } from '../types'
import { weaponOptions } from '../utils/filterIcons'
import { buildImageUrl } from '../utils/imageUrl'

const route = useRoute()

const avatar = ref<AvatarBaseInfoResponse | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const imageBroken = ref(false)

const avatarId = computed(() => {
  const raw = route.params.id
  const value = Number(Array.isArray(raw) ? raw[0] : raw)
  return Number.isInteger(value) && value > 0 ? value : null
})

const imageUrl = computed(() => {
  const name = avatar.value?.gachaImageName
  return name ? buildImageUrl('UI_Gacha', name) : undefined
})

const showImage = computed(() => Boolean(imageUrl.value) && !imageBroken.value)

const weaponLabel = computed(
  () => weaponOptions.find((item) => item.value === avatar.value?.weaponType)?.label ?? '',
)

const birthdayText = computed(() => {
  const birth = avatar.value?.birth
  if (!birth?.month || !birth.day) return ''
  return `${birth.month} 月 ${birth.day} 日`
})

const releaseDateText = computed(() => avatar.value?.releaseTime?.slice(0, 10) ?? '')

/** after 优先，after 为 null/undefined 时才回退 befor。 */
function pick(value?: { after?: string; befor?: string }): string {
  return value?.after ?? value?.befor ?? ''
}

const infoItems = computed<{ label: string; value: string }[]>(() => {
  const data = avatar.value
  if (!data) return []

  const items: { label: string; value: string }[] = []

  const elementValue = pick(data.element)
  if (elementValue) {
    items.push({ label: pick(data.vision) || '神之眼', value: elementValue })
  }

  if (weaponLabel.value) items.push({ label: '武器', value: weaponLabel.value })

  if (data.affiliation?.length) {
    items.push({ label: '所属', value: data.affiliation.join('、') })
  }

  const constellationValue = pick(data.constellation)
  if (constellationValue) items.push({ label: '命之座', value: constellationValue })

  if (birthdayText.value) items.push({ label: '生日', value: birthdayText.value })

  const voices: [string, string | undefined][] = [
    ['汉语配音', data.cv?.cn],
    ['英语配音', data.cv?.en],
    ['日语配音', data.cv?.jp],
    ['韩语配音', data.cv?.kr],
  ]
  for (const [label, value] of voices) {
    if (value) items.push({ label, value })
  }

  if (releaseDateText.value) items.push({ label: '上线时间', value: releaseDateText.value })

  return items
})

async function load() {
  const id = avatarId.value
  if (!id) {
    avatar.value = null
    error.value = '角色不存在'
    return
  }

  loading.value = true
  error.value = null
  imageBroken.value = false

  try {
    avatar.value = await getAvatarBaseInfo(id)
  } catch (err) {
    avatar.value = null
    error.value = err instanceof Error ? err.message : '加载角色详情失败'
  } finally {
    loading.value = false
  }
}

watch(avatarId, () => void load(), { immediate: true })
</script>

<template>
  <section class="avatar-detail">
    <header class="avatar-detail__header">
      <RouterLink to="/avatars" class="avatar-detail__back">← 返回角色列表</RouterLink>
    </header>

    <p v-if="loading" class="avatar-detail__state">加载中…</p>

    <div v-else-if="error" class="avatar-detail__state avatar-detail__state--error">
      <p>{{ error }}</p>
      <div class="avatar-detail__actions">
        <button type="button" class="avatar-detail__retry" @click="load">重试</button>
        <RouterLink to="/avatars">返回角色列表</RouterLink>
      </div>
    </div>

    <div v-else-if="avatar" class="avatar-detail__body">
      <figure class="avatar-detail__figure">
        <img
          v-if="showImage"
          class="avatar-detail__image"
          :src="imageUrl"
          alt=""
          @error="imageBroken = true"
        />
        <div v-else class="avatar-detail__placeholder">{{ avatar.name }}</div>
      </figure>

      <div class="avatar-detail__info">
        <p v-if="avatar.title" class="avatar-detail__title">{{ avatar.title }}</p>
        <h1 class="avatar-detail__name">{{ avatar.name }}</h1>

        <dl class="avatar-detail__meta">
          <div v-for="item in infoItems" :key="item.label" class="avatar-detail__item">
            <dt>{{ item.label }}</dt>
            <dd>{{ item.value }}</dd>
          </div>
        </dl>

        <p v-if="avatar.desc" class="avatar-detail__desc">{{ avatar.desc }}</p>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;
@use '../styles/mixins' as *;

.avatar-detail {
  display: flex;
  flex-direction: column;
  gap: $space-4;
  max-width: 100%;
  margin: 0 auto;
}

.avatar-detail__header {
  display: flex;
  align-items: center;
}

.avatar-detail__back {
  color: $color-text-secondary;

  &:hover {
    color: $color-accent;
  }
}

.avatar-detail__state {
  padding: $space-6 0;
  color: $color-text-secondary;
  text-align: center;
}

.avatar-detail__state--error {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-3;
  color: $color-danger;
}

.avatar-detail__actions {
  display: flex;
  align-items: center;
  gap: $space-3;
}

.avatar-detail__retry {
  padding: $space-2 $space-4;
  color: $color-bg-base;
  background-color: $color-accent;
  border: none;
  border-radius: $radius-full;
  cursor: pointer;
}

.avatar-detail__body {
  display: grid;
  gap: $space-4;
}

.avatar-detail__figure {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background-image: linear-gradient(160deg, rgba(211, 169, 92, 0.12), transparent 55%);
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.avatar-detail__image {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.avatar-detail__placeholder {
  padding: $space-6;
  color: $color-text-muted;
  font-size: $font-size-3xl;
}

.avatar-detail__info {
  display: flex;
  flex-direction: column;
  gap: $space-3;
}

.avatar-detail__title {
  color: $color-text-secondary;
  font-size: $font-size-lg;
}

.avatar-detail__name {
  color: $color-accent;
  font-family: $font-family-base;
  font-size: $font-size-3xl;
}

.avatar-detail__meta {
  display: grid;
  gap: $space-2;
}

.avatar-detail__item {
  display: grid;
  grid-template-columns: 72px 1fr;
  gap: $space-2;
  font-size: $font-size-sm;

  dt {
    color: $color-text-muted;
  }

  dd {
    margin: 0;
    color: $color-text-primary;
  }
}

.avatar-detail__desc {
  color: $color-text-secondary;
  line-height: var(--line-height-base);
}

@include media-up('md') {
  .avatar-detail__body {
    grid-template-columns: minmax(240px, 50%) 1fr;
    gap: $space-6;
  }

  .avatar-detail__figure {
    aspect-ratio: auto;
  }
}
</style>
