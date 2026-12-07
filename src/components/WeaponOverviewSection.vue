<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import type { WeaponBaseInfoResponse } from '../types'
import { getWeaponIcon } from '../utils/weaponImage'
import { weaponOptions } from '../utils/filterOptions'

const AWAKEN_LEVEL = 40

const props = defineProps<{
  weapon: WeaponBaseInfoResponse
  level: number
}>()

const brokenIcon = ref<string | null>(null)

const imageUrl = computed(() => {
  const useAwakened = props.level >= AWAKEN_LEVEL && props.weapon.awakenIcon
  return getWeaponIcon(useAwakened ? props.weapon.awakenIcon : props.weapon.icon)
})

const showImage = computed(() => Boolean(imageUrl.value) && brokenIcon.value !== imageUrl.value)

const weaponTypeLabel = computed(
  () =>
    weaponOptions.find((option) => option.value === props.weapon.weaponType)?.label ??
    props.weapon.weaponType ??
    '未知类型',
)

watch(
  () => props.weapon.id,
  () => {
    brokenIcon.value = null
  },
)

function handleImageError() {
  brokenIcon.value = imageUrl.value ?? null
}
</script>

<template>
  <section class="weapon-overview">
    <figure class="weapon-overview__figure">
      <img
        v-if="showImage"
        class="weapon-overview__image"
        :src="imageUrl"
        alt=""
        loading="lazy"
        @error="handleImageError"
      />
      <div v-else class="weapon-overview__placeholder">{{ weapon.name ?? '未知武器' }}</div>
    </figure>

    <div class="weapon-overview__info">
      <h1 class="weapon-overview__name">{{ weapon.name ?? '未知武器' }}</h1>

      <div class="weapon-overview__meta">
        <span>{{ weaponTypeLabel }}</span>
        <span v-if="weapon.rankLevel" class="weapon-overview__stars">
          <span v-for="index in weapon.rankLevel" :key="index">★</span>
        </span>
      </div>

      <p v-if="weapon.desc" class="weapon-overview__desc">{{ weapon.desc }}</p>
    </div>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;
@use '../styles/mixins' as *;

.weapon-overview {
  display: grid;
  gap: $space-4;
}

.weapon-overview__figure {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 200px;
  margin-inline: auto;
  aspect-ratio: 1;
  overflow: hidden;
  background-image: linear-gradient(160deg, rgba(211, 169, 92, 0.12), transparent 55%);
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.weapon-overview__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.weapon-overview__placeholder {
  padding: $space-6;
  color: $color-text-muted;
  font-size: $font-size-2xl;
  text-align: center;
  word-break: break-word;
}

.weapon-overview__info {
  display: flex;
  flex-direction: column;
  gap: $space-3;
}

.weapon-overview__name {
  color: $color-accent;
  font-size: $font-size-3xl;
}

.weapon-overview__meta {
  display: flex;
  align-items: center;
  gap: $space-3;
  color: $color-text-secondary;
  font-size: $font-size-sm;
}

.weapon-overview__stars {
  color: $color-accent;
  letter-spacing: 0.08em;
}

.weapon-overview__desc {
  color: $color-text-secondary;
  line-height: var(--line-height-base);
}

@include media-up('md') {
  .weapon-overview {
    grid-template-columns: 256px minmax(0, 1fr);
    align-items: center;
    gap: $space-6;
  }
}
</style>
