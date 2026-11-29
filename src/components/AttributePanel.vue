<script setup lang="ts">
import { computed, ref } from 'vue'

import { formatAscensionValue, formatAttributeValue } from '../utils/attributeFormat'

const props = defineProps<{
  hp?: number[]
  atk?: number[]
  def?: number[]
  elementMastery?: number | null
  ascensionStatName?: string
  ascensionStatValue?: number[]
}>()

const level = ref(90)

const baseValues = computed(() =>
  [
    { label: '生命值', value: props.hp?.[level.value - 1] },
    { label: '攻击力', value: props.atk?.[level.value - 1] },
    { label: '防御力', value: props.def?.[level.value - 1] },
  ].map((item) => ({
    label: item.label,
    value: item.value == null ? '—' : formatAttributeValue(item.value),
  })),
)

const masteryText = computed(() =>
  props.elementMastery == null ? '' : formatAttributeValue(props.elementMastery),
)

const ascensionText = computed(() => {
  const value = props.ascensionStatValue?.[level.value - 1]
  if (value == null) return ''

  return formatAscensionValue(props.ascensionStatName, value)
})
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
          max="100"
          step="1"
        />
      </label>
    </header>

    <dl class="attribute-panel__list">
      <div v-for="item in baseValues" :key="item.label" class="attribute-panel__item">
        <dt>{{ item.label }}</dt>
        <dd>{{ item.value }}</dd>
      </div>
      <div v-if="masteryText" class="attribute-panel__item">
        <dt>元素精通</dt>
        <dd>{{ masteryText }}</dd>
      </div>
      <div v-if="ascensionStatName && ascensionText" class="attribute-panel__item">
        <dt>{{ ascensionStatName }}</dt>
        <dd>{{ ascensionText }}</dd>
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
