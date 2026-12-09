<script setup lang="ts">
import type { RelicAffix } from '../utils/reliquaryDetail'

defineProps<{
  affixes: RelicAffix[]
}>()
</script>

<template>
  <section v-if="affixes.length" class="reliquary-affix">
    <h2 class="reliquary-affix__title">套装效果</h2>

    <ul class="reliquary-affix__list">
      <li v-for="affix in affixes" :key="affix.count" class="reliquary-affix__item">
        <p class="reliquary-affix__count">{{ affix.count }} 件套</p>
        <p class="reliquary-affix__desc">{{ affix.desc }}</p>
      </li>
    </ul>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;

.reliquary-affix {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  padding: $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.reliquary-affix__title {
  color: $color-text-primary;
  font-size: $font-size-lg;
}

.reliquary-affix__list {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  margin: 0;
  padding: 0;
}

.reliquary-affix__count {
  color: $color-accent;
  font-size: $font-size-sm;
}

.reliquary-affix__desc {
  color: $color-text-secondary;
  line-height: var(--line-height-base);
}
</style>
