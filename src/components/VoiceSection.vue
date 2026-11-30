<script setup lang="ts">
import { ref } from 'vue'

import type { Battle, Daily } from '../types'
import { formatRichText } from '../utils/richText'

withDefaults(
  defineProps<{
    dailies: Daily[]
    battles: Battle[]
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

const activeGroup = ref<'dailies' | 'battles'>('dailies')

const groups = [
  { key: 'dailies', label: '日常语音' },
  { key: 'battles', label: '战斗语音' },
] as const
</script>

<template>
  <section class="voice-section">
    <p v-if="loading" class="voice-section__state">加载中…</p>

    <div v-else-if="error" class="voice-section__state voice-section__state--error">
      <p>{{ error }}</p>
      <button type="button" class="voice-section__retry" @click="emit('retry')">重试</button>
    </div>

    <template v-else>
      <nav class="voice-section__tabs">
        <button
          v-for="group in groups"
          :key="group.key"
          type="button"
          class="voice-section__tab"
          :class="{ 'is-active': activeGroup === group.key }"
          @click="activeGroup = group.key"
        >
          {{ group.label }}
        </button>
      </nav>

      <div v-if="activeGroup === 'dailies'" class="voice-section__list">
        <article
          v-for="(voice, index) in dailies"
          :key="`daily-${voice.title}-${index}`"
          class="voice-section__item"
        >
          <h3 class="voice-section__title">{{ voice.title }}</h3>
          <div class="voice-section__text" v-html="formatRichText(voice.text)"></div>
        </article>
        <p v-if="dailies.length === 0" class="voice-section__state">暂无日常语音</p>
      </div>

      <div v-else class="voice-section__list">
        <article
          v-for="(voice, index) in battles"
          :key="`battle-${voice.title}-${index}`"
          class="voice-section__item"
        >
          <h3 class="voice-section__title">{{ voice.title }}</h3>
          <div class="voice-section__text" v-html="formatRichText(voice.text)"></div>
        </article>
        <p v-if="battles.length === 0" class="voice-section__state">暂无战斗语音</p>
      </div>
    </template>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;

.voice-section__tabs {
  display: flex;
  gap: $space-2;
  margin-bottom: $space-3;
}

.voice-section__tab {
  padding: $space-2 $space-3;
  color: $color-text-secondary;
  background: transparent;
  border: 1px solid $color-border;
  border-radius: $radius-full;
  cursor: pointer;

  &:hover {
    color: $color-text-primary;
  }

  &.is-active {
    color: $color-accent;
    border-color: $color-accent;
    background-color: $color-accent-soft;
  }
}

.voice-section__list {
  display: flex;
  flex-direction: column;
  gap: $space-3;
}

.voice-section__item {
  padding: $space-3 $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.voice-section__title {
  margin-bottom: $space-1;
  color: $color-accent;
  font-size: $font-size-base;
}

.voice-section__text {
  color: $color-text-secondary;
  line-height: var(--line-height-base);
}

.voice-section__state {
  padding: $space-6 0;
  color: $color-text-secondary;
  text-align: center;
}

.voice-section__state--error {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-3;
  color: $color-danger;
}

.voice-section__retry {
  padding: $space-2 $space-4;
  color: $color-bg-base;
  background-color: $color-accent;
  border: none;
  border-radius: $radius-full;
  cursor: pointer;
}
</style>
