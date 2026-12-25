<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'

import type { CharacterBrief } from '../types'
import { getCharacterIcon } from '../utils/accountImage'

const props = defineProps<{
  character: CharacterBrief
  to: string
  description?: string
}>()

const broken = ref(false)
const iconUrl = computed(() => getCharacterIcon(props.character.iconName))
const nameText = computed(() => props.character.name ?? '未知角色')
const placeholder = computed(() => props.character.name?.slice(0, 1) ?? '?')

watch(
  () => props.character.iconName,
  () => {
    broken.value = false
  },
)
</script>

<template>
  <RouterLink class="character-card" :to="to">
    <span class="character-card__media">
      <img
        v-if="iconUrl && !broken"
        class="character-card__image"
        :src="iconUrl"
        alt=""
        loading="lazy"
        @error="broken = true"
      />
      <span v-else class="character-card__placeholder">{{ placeholder }}</span>
    </span>

    <span class="character-card__name">{{ nameText }}</span>
    <span class="character-card__level">等级 {{ character.level ?? '—' }}</span>
    <span v-if="description" class="character-card__description">{{ description }}</span>
  </RouterLink>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;

.character-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: inherit;
  text-decoration: none;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  transition:
    transform $transition-base,
    border-color $transition-base,
    box-shadow $transition-base;

  &:hover {
    border-color: $color-accent;
    box-shadow: $shadow-glow;
    transform: translateY(-2px);
  }

  &:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: 2px;
  }
}

.character-card__media {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  background-image: linear-gradient(160deg, rgba(211, 169, 92, 0.12), transparent 55%);
}

.character-card__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.character-card__placeholder {
  color: $color-text-muted;
  font-size: $font-size-3xl;
}

.character-card__name {
  padding: $space-2 $space-3 0;
  font-size: $font-size-sm;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.character-card__level {
  padding: $space-1 $space-3 $space-2;
  color: $color-text-muted;
  font-size: $font-size-xs;
}

.character-card__description {
  padding: 0 $space-3 $space-2;
  color: $color-accent;
  font-size: $font-size-xs;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .character-card {
    transition: none;
  }

  .character-card:hover {
    transform: none;
  }
}
</style>
