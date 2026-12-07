<script setup lang="ts">
import { computed, reactive } from 'vue'

import MaterialList from './MaterialList.vue'
import type { CostItem } from '../types'
import { collectTalentMaterials, mergeMaterials, type MaterialLevel } from '../utils/material'

const props = defineProps<{
  title?: string
  sections: {
    label?: string
    min: number
    max: number
    from: number
    to: number
  }[]
  levels: MaterialLevel[]
}>()

const rows = reactive(
  props.sections.map((section) => ({
    label: section.label,
    min: section.min,
    max: section.max,
    from: section.from,
    to: section.to,
  })),
)

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min

  return Math.min(max, Math.max(min, Math.round(value)))
}

function normalize(row: { min: number; max: number; from: number; to: number }) {
  row.from = clamp(row.from, row.min, row.max)
  row.to = clamp(row.to, row.min, row.max)
}

const anchors = computed<CostItem[]>(() => {
  for (let index = props.levels.length - 1; index >= 0; index -= 1) {
    const items = props.levels[index]?.costItems
    if (items && items.length > 0) return items
  }

  return []
})

const items = computed<CostItem[]>(() =>
  mergeMaterials(
    rows.flatMap((row) => collectTalentMaterials(props.levels, row.from, row.to)),
    anchors.value,
  ),
)
</script>

<template>
  <section class="material-calculator">
    <h2 v-if="title" class="material-calculator__title">{{ title }}</h2>

    <div class="material-calculator__groups">
      <div
        v-for="(row, index) in rows"
        :key="row.label ?? index"
        class="material-calculator__group"
      >
        <span v-if="row.label" class="material-calculator__label">{{ row.label }}</span>
        <label class="material-calculator__field">
          <input
            v-model.number="row.from"
            class="material-calculator__input"
            type="number"
            :min="row.min"
            :max="row.max"
            @change="normalize(row)"
          />
          <span>→</span>
          <input
            v-model.number="row.to"
            class="material-calculator__input"
            type="number"
            :min="row.min"
            :max="row.max"
            @change="normalize(row)"
          />
        </label>
      </div>
    </div>

    <MaterialList v-if="items.length > 0" :items="items" />
    <p v-else class="material-calculator__empty">当前区间无需材料</p>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;

.material-calculator {
  display: flex;
  flex-direction: column;
  gap: $space-3;
}

.material-calculator__title {
  color: $color-text-primary;
  font-size: $font-size-lg;
}

.material-calculator__groups {
  display: flex;
  flex-direction: column;
  gap: $space-2;
}

.material-calculator__group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2;
}

.material-calculator__label {
  min-width: 64px;
  color: $color-text-secondary;
  font-size: $font-size-sm;
}

.material-calculator__field {
  display: inline-flex;
  align-items: center;
  gap: $space-1;
  color: $color-text-muted;
  font-size: $font-size-xs;
}

.material-calculator__input {
  width: 56px;
  padding: 2px 6px;
  color: $color-text-primary;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-sm;
}

.material-calculator__empty {
  color: $color-text-muted;
  font-size: $font-size-sm;
}
</style>
