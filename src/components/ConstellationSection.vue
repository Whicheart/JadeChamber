<script setup lang="ts">
import { reactive } from 'vue'

import type { Constellation } from '../types'
import { buildImageUrl } from '../utils/imageUrl'
import { formatRichText } from '../utils/richText'

withDefaults(
  defineProps<{
    constellations: Constellation[]
    loading?: boolean
    error?: string | null
  }>(),
  {
    loading: false,
    error: null,
  },
)

const emit = defineEmits<{
  retry: []
}>()

const switchStates = reactive<Record<string, boolean>>({})
const brokenIcons = reactive<Record<string, boolean>>({})

function itemKey(item: Constellation): string {
  return String(item.id ?? item.name ?? '')
}

function iconUrl(item: Constellation): string | undefined {
  return item.iconName ? buildImageUrl('UI_Talent', item.iconName) : undefined
}

function isIconBroken(item: Constellation): boolean {
  return brokenIcons[itemKey(item)] === true
}

function markIconBroken(item: Constellation): void {
  brokenIcons[itemKey(item)] = true
}

function hasDescSwitch(item: Constellation): boolean {
  return Boolean(item.desc && item.descExtra)
}

/** 默认展示强化后的 descExtra。 */
function isAfter(item: Constellation): boolean {
  return switchStates[itemKey(item)] ?? true
}

function toggleDesc(item: Constellation): void {
  const key = itemKey(item)
  switchStates[key] = !isAfter(item)
}

function descText(item: Constellation): string {
  const desc = item.desc ?? ''
  const descExtra = item.descExtra ?? ''
  return isAfter(item) ? descExtra || desc : desc || descExtra
}
</script>

<template>
  <section class="constellation-section">
    <p v-if="loading" class="constellation-section__state">加载中…</p>

    <div v-else-if="error" class="constellation-section__state constellation-section__state--error">
      <p>{{ error }}</p>
      <button type="button" class="constellation-section__retry" @click="emit('retry')">
        重试
      </button>
    </div>

    <p v-else-if="constellations.length === 0" class="constellation-section__state">
      暂无命之座数据
    </p>

    <div v-else class="constellation-section__grid">
      <article
        v-for="item in constellations"
        :key="itemKey(item)"
        class="constellation-section__card"
      >
        <div class="constellation-section__head">
          <img
            v-if="iconUrl(item) && !isIconBroken(item)"
            class="constellation-section__icon"
            :src="iconUrl(item)"
            alt=""
            loading="lazy"
            @error="markIconBroken(item)"
          />
          <span v-else class="constellation-section__icon constellation-section__icon--placeholder">
            {{ item.name?.slice(0, 1) ?? '?' }}
          </span>

          <h3 class="constellation-section__name">{{ item.name }}</h3>

          <div v-if="hasDescSwitch(item)" class="constellation-section__switch">
            <button
              type="button"
              class="constellation-section__switch-button"
              :class="{ 'is-on': isAfter(item) }"
              @click="toggleDesc(item)"
            >
              <span class="constellation-section__switch-thumb"></span>
            </button>
            <span class="constellation-section__switch-label">
              {{ isAfter(item) ? '强化后' : '强化前' }}
            </span>
          </div>
        </div>

        <div class="constellation-section__desc" v-html="formatRichText(descText(item))"></div>
      </article>
    </div>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;
@use '../styles/mixins' as *;

.constellation-section__grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: $space-3;
}

@include media-up('md') {
  .constellation-section__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: $space-4;
  }
}

.constellation-section__card {
  padding: $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.constellation-section__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2 $space-3;
  margin-bottom: $space-3;
}

.constellation-section__icon {
  width: 56px;
  height: 56px;
  object-fit: cover;
  border-radius: $radius-full;
}

.constellation-section__icon--placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: $color-text-muted;
  font-size: $font-size-lg;
  background-color: $color-bg-overlay;
}

.constellation-section__name {
  flex: 1;
  min-width: 0;
  color: $color-accent;
  font-size: $font-size-lg;
}

.constellation-section__switch {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: center;
  gap: $space-1;
}

.constellation-section__switch-button {
  position: relative;
  width: 40px;
  height: 22px;
  padding: 0;
  background-color: $color-bg-overlay;
  border: 1px solid $color-border;
  border-radius: $radius-full;
  cursor: pointer;
  transition: background-color $transition-base;

  &.is-on {
    background-color: $color-accent;
    border-color: $color-accent;
  }
}

.constellation-section__switch-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  background-color: $color-text-primary;
  border-radius: $radius-full;
  transition: transform $transition-base;
}

.constellation-section__switch-button.is-on .constellation-section__switch-thumb {
  transform: translateX(18px);
}

.constellation-section__switch-label {
  color: $color-text-muted;
  font-size: $font-size-xs;
}

.constellation-section__desc {
  color: $color-text-secondary;
  line-height: var(--line-height-base);
}

.constellation-section :deep(.skill-text__link) {
  text-decoration: underline dotted;
  text-underline-offset: 0.25em;
  cursor: pointer;
}

.constellation-section :deep(.skill-text__link:hover) {
  text-decoration-style: solid;
}

.constellation-section__state {
  padding: $space-6 0;
  color: $color-text-secondary;
  text-align: center;
}

.constellation-section__state--error {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-3;
  color: $color-danger;
}

.constellation-section__retry {
  padding: $space-2 $space-4;
  color: $color-bg-base;
  background-color: $color-accent;
  border: none;
  border-radius: $radius-full;
  cursor: pointer;
}
</style>
