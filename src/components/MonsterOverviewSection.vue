<script setup lang="ts">
import { computed, ref } from 'vue'

import type { MonsterBaseInfoResponse } from '../types'
import { getMonsterIcon } from '../utils/monsterImage'

const props = defineProps<{
  monster: MonsterBaseInfoResponse
}>()

const broken = ref(false)

const iconUrl = computed(() => getMonsterIcon(props.monster.iconName))
const placeholder = computed(() => props.monster.name?.slice(0, 1) ?? '?')
const specialNames = computed(() => props.monster.specialName ?? [])
</script>

<template>
  <section class="monster-overview">
    <figure class="monster-overview__figure">
      <img
        v-if="iconUrl && !broken"
        class="monster-overview__image"
        :src="iconUrl"
        alt=""
        @error="broken = true"
      />
      <span v-else class="monster-overview__placeholder">{{ placeholder }}</span>
    </figure>

    <div class="monster-overview__info">
      <h1 class="monster-overview__name">{{ monster.name ?? '未知怪物' }}</h1>
      <p v-if="monster.title" class="monster-overview__title">{{ monster.title }}</p>
      <ul v-if="specialNames.length" class="monster-overview__aliases">
        <li v-for="alias in specialNames" :key="alias" class="monster-overview__alias">
          {{ alias }}
        </li>
      </ul>
    </div>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;
@use '../styles/mixins' as *;

.monster-overview {
  display: flex;
  align-items: center;
  gap: $space-4;
  padding: $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.monster-overview__figure {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 96px;
  height: 96px;
  overflow: hidden;
  background-color: $color-bg-base;
  border: 1px solid $color-border;
  border-radius: $radius-md;
}

.monster-overview__image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.monster-overview__placeholder {
  color: $color-text-muted;
  font-size: $font-size-3xl;
}

.monster-overview__info {
  display: flex;
  flex-direction: column;
  gap: $space-2;
  min-width: 0;
}

.monster-overview__name {
  color: $color-accent;
  font-size: $font-size-2xl;
}

.monster-overview__title {
  color: $color-text-secondary;
  font-size: $font-size-sm;
}

.monster-overview__aliases {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
  margin: 0;
  padding: 0;
  list-style: none;
}

.monster-overview__alias {
  padding: 2px $space-2;
  color: $color-text-secondary;
  font-size: $font-size-xs;
  background-color: $color-bg-overlay;
  border: 1px solid $color-border;
  border-radius: $radius-full;
}

@include media-up('md') {
  .monster-overview__figure {
    width: 120px;
    height: 120px;
  }
}
</style>
