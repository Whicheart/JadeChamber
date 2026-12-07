<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { formatRichText } from '../utils/richText'

const props = defineProps<{
  name?: string
  descriptions: string[]
}>()

const rank = ref(1)
const maxRank = computed(() => Math.min(5, props.descriptions.length))
const currentDescription = computed(() => props.descriptions[rank.value - 1] ?? '')

watch(
  () => props.descriptions,
  () => {
    rank.value = Math.min(Math.max(1, rank.value), Math.max(1, maxRank.value))
  },
  { deep: true },
)
</script>

<template>
  <section class="weapon-affix">
    <h2 v-if="name" class="weapon-affix__name">{{ name }}</h2>

    <div v-if="maxRank > 0" class="weapon-affix__ranks">
      <button
        v-for="index in maxRank"
        :key="index"
        type="button"
        class="weapon-affix__rank"
        :class="{ 'is-active': rank === index }"
        @click="rank = index"
      >
        R{{ index }}
      </button>
    </div>

    <p
      v-if="currentDescription"
      class="weapon-affix__text"
      v-html="formatRichText(currentDescription)"
    ></p>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;

.weapon-affix {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  padding: $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.weapon-affix__name {
  color: $color-accent;
  font-size: $font-size-lg;
}

.weapon-affix__ranks {
  display: flex;
  align-self: flex-start;
  width: fit-content;
  max-width: 100%;
  overflow: hidden;
  background-color: $color-bg-base;
  border: 1px solid $color-border;
  border-radius: $radius-full;
}

.weapon-affix__rank {
  flex: 0 0 auto;
  min-width: 44px;
  padding: $space-1 $space-3;
  color: $color-text-secondary;
  font: inherit;
  white-space: nowrap;
  background: transparent;
  border: none;
  cursor: pointer;
  transition:
    color $transition-base,
    background-color $transition-base;

  &:hover {
    color: $color-text-primary;
  }

  &.is-active {
    color: $color-bg-base;
    background-color: $color-accent;
  }

  &:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: -2px;
  }
}

.weapon-affix__text {
  color: $color-text-secondary;
  line-height: var(--line-height-base);
}
</style>
