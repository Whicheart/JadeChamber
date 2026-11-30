<script setup lang="ts">
import type { Story } from '../types'
import { formatRichText } from '../utils/richText'

withDefaults(
  defineProps<{
    stories: Story[]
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
</script>

<template>
  <section class="story-section">
    <p v-if="loading" class="story-section__state">加载中…</p>

    <div v-else-if="error" class="story-section__state story-section__state--error">
      <p>{{ error }}</p>
      <button type="button" class="story-section__retry" @click="emit('retry')">重试</button>
    </div>

    <p v-else-if="stories.length === 0" class="story-section__state">暂无故事数据</p>

    <div v-else class="story-section__list">
      <article
        v-for="(story, index) in stories"
        :key="`${story.title}-${index}`"
        class="story-section__card"
      >
        <header class="story-section__head">
          <h3 class="story-section__title">{{ story.title }}</h3>
          <p v-if="story.tips?.length" class="story-section__tips">{{ story.tips.join(' · ') }}</p>
        </header>

        <p v-if="!story.text?.trim()" class="story-section__empty">暂无内容</p>
        <div v-else class="story-section__text" v-html="formatRichText(story.text)"></div>
      </article>
    </div>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;

.story-section__list {
  display: flex;
  flex-direction: column;
  gap: $space-3;
}

.story-section__card {
  padding: $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.story-section__head {
  margin-bottom: $space-3;
}

.story-section__title {
  color: $color-accent;
  font-size: $font-size-lg;
}

.story-section__tips {
  margin-top: $space-1;
  color: $color-text-muted;
  font-size: $font-size-xs;
}

.story-section__text,
.story-section__empty {
  color: $color-text-secondary;
  line-height: var(--line-height-base);
}

.story-section__empty {
  color: $color-text-muted;
}

.story-section__state {
  padding: $space-6 0;
  color: $color-text-secondary;
  text-align: center;
}

.story-section__state--error {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-3;
  color: $color-danger;
}

.story-section__retry {
  padding: $space-2 $space-4;
  color: $color-bg-base;
  background-color: $color-accent;
  border: none;
  border-radius: $radius-full;
  cursor: pointer;
}
</style>
