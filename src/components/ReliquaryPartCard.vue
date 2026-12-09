<script setup lang="ts">
import { computed, ref } from 'vue'

import type { Contains } from '../types'
import { getRelicSetIcon } from '../utils/reliquaryImage'

const props = defineProps<{
  part: Contains
  slotLabel?: string
}>()

const expanded = ref(false)
const iconBroken = ref(false)

const iconUrl = computed(() => getRelicSetIcon(props.part.iconName))
const placeholder = computed(() => props.part.name?.slice(0, 1) ?? '?')
const story = computed(() => props.part.story ?? [])
</script>

<template>
  <article class="reliquary-part">
    <button type="button" class="reliquary-part__toggle" @click="expanded = !expanded">
      <img
        v-if="iconUrl && !iconBroken"
        class="reliquary-part__icon"
        :src="iconUrl"
        alt=""
        @error="iconBroken = true"
      />
      <span v-else class="reliquary-part__icon reliquary-part__icon--placeholder">
        {{ placeholder }}
      </span>

      <span class="reliquary-part__heading">
        <span class="reliquary-part__name">{{ part.name ?? '未知部件' }}</span>
        <span v-if="slotLabel" class="reliquary-part__slot">{{ slotLabel }}</span>
      </span>

      <span class="reliquary-part__action">{{ expanded ? '收起' : '展开' }}</span>
    </button>

    <div v-if="expanded" class="reliquary-part__body">
      <p v-if="part.desc" class="reliquary-part__desc">{{ part.desc }}</p>

      <div v-if="story.length" class="reliquary-part__story">
        <p v-for="(paragraph, index) in story" :key="index" class="reliquary-part__paragraph">
          {{ paragraph }}
        </p>
      </div>
    </div>
  </article>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;

.reliquary-part {
  overflow: hidden;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.reliquary-part__toggle {
  display: flex;
  align-items: center;
  gap: $space-3;
  width: 100%;
  padding: $space-3 $space-4;
  color: inherit;
  text-align: left;
  cursor: pointer;

  &:hover {
    color: $color-accent;
  }

  &:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: -2px;
  }
}

.reliquary-part__icon {
  flex-shrink: 0;
  width: 56px;
  height: 56px;
  object-fit: contain;
  background-color: $color-bg-base;
  border: 1px solid $color-border;
  border-radius: $radius-md;
}

.reliquary-part__icon--placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: $color-text-muted;
  font-size: $font-size-xl;
}

.reliquary-part__heading {
  display: flex;
  flex-direction: column;
  gap: $space-1;
  min-width: 0;
}

.reliquary-part__name {
  color: $color-text-primary;
  font-size: $font-size-base;
}

.reliquary-part__slot {
  color: $color-text-muted;
  font-size: $font-size-xs;
}

.reliquary-part__action {
  margin-left: auto;
  color: $color-accent;
  font-size: $font-size-sm;
}

.reliquary-part__body {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  padding: $space-3 $space-4 $space-4;
  border-top: 1px solid $color-border;
}

.reliquary-part__desc {
  color: $color-text-secondary;
  line-height: var(--line-height-base);
}

.reliquary-part__story {
  display: flex;
  flex-direction: column;
  gap: $space-2;
}

.reliquary-part__paragraph {
  color: $color-text-secondary;
  line-height: var(--line-height-base);

  &:empty {
    min-height: 1.5em;
  }
}
</style>
