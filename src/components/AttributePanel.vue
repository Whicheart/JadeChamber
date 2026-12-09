<script setup lang="ts">
import type { AttributeItem } from '../types'

defineProps<{
  items: AttributeItem[]
  max?: number
}>()

const level = defineModel<number>('level', { default: 90 })
</script>

<template>
  <section class="attribute-panel">
    <header class="attribute-panel__header">
      <h2 class="attribute-panel__title">属性</h2>
      <label class="attribute-panel__level">
        <span>等级 {{ level }}</span>
        <input
          v-model.number="level"
          class="attribute-panel__range"
          type="range"
          min="1"
          :max="max ?? 100"
          step="1"
        />
      </label>
    </header>

    <dl class="attribute-panel__list">
      <div
        v-for="(item, index) in items"
        :key="`${item.label}-${index}`"
        class="attribute-panel__item"
      >
        <dt>{{ item.label }}</dt>
        <dd>{{ item.value }}</dd>
      </div>
    </dl>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;

.attribute-panel {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  padding: $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.attribute-panel__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: $space-2;
}

.attribute-panel__title {
  color: $color-text-primary;
  font-size: $font-size-lg;
}

.attribute-panel__level {
  display: flex;
  align-items: center;
  gap: $space-2;
  color: $color-text-secondary;
  font-size: $font-size-sm;
}

.attribute-panel__range {
  width: 160px;
  accent-color: $color-accent;
}

.attribute-panel__list {
  display: grid;
  gap: $space-1;
}

.attribute-panel__item {
  display: grid;
  grid-template-columns: 96px 1fr;
  gap: $space-2;
  font-size: $font-size-sm;

  dt {
    color: $color-text-muted;
  }

  dd {
    margin: 0;
    color: $color-text-primary;
  }
}
</style>
