<script setup lang="ts">
import type { CharacterStat } from '../types'
import { formatStatBreakdown, formatStatValue } from '../utils/accountFormat'

defineProps<{
  stats: CharacterStat[]
}>()
</script>

<template>
  <dl class="stat-list">
    <div
      v-for="(stat, index) in stats"
      :key="stat.key ?? `${stat.label}-${index}`"
      class="stat-list__item"
    >
      <dt class="stat-list__label">{{ stat.label ?? '未知属性' }}</dt>
      <dd class="stat-list__values">
        <span class="stat-list__total">{{ formatStatValue(stat) }}</span>
        <span v-if="formatStatBreakdown(stat)" class="stat-list__breakdown">
          {{ formatStatBreakdown(stat) }}
        </span>
      </dd>
    </div>
  </dl>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;

.stat-list {
  display: grid;
  gap: $space-2;
  margin: 0;
}

.stat-list__item {
  display: grid;
  grid-template-columns: 112px 1fr;
  gap: $space-2;
  padding-bottom: $space-2;
  border-bottom: 1px solid $color-border;

  &:last-child {
    padding-bottom: 0;
    border-bottom: none;
  }
}

.stat-list__label {
  color: $color-text-muted;
  font-size: $font-size-sm;
}

.stat-list__values {
  display: flex;
  flex-direction: column;
  gap: $space-1;
  margin: 0;
}

.stat-list__total {
  color: $color-text-primary;
  font-size: $font-size-sm;
}

.stat-list__breakdown {
  color: $color-text-muted;
  font-size: $font-size-xs;
}
</style>
