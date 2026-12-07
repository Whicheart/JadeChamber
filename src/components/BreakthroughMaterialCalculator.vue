<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import MaterialList from './MaterialList.vue'
import type { CostItem } from '../types'
import {
  chooseBreakthroughCap,
  isBreakthroughTrigger,
  normalizeBreakthroughLevel,
  resolveBreakthroughCap,
} from '../utils/breakthroughCap'
import {
  collectBreakthroughMaterials,
  mergeMaterials,
  type BreakthroughStage,
} from '../utils/material'

const props = defineProps<{
  title?: string
  stages: BreakthroughStage[]
}>()

const initialLevel = ref(1)
const targetLevel = ref(90)
const initialCap = ref(resolveBreakthroughCap(1, false, props.stages))
const targetCap = ref(resolveBreakthroughCap(90, false, props.stages))

const firstTriggerLevel = computed(() => props.stages[0]?.triggerLevel ?? 20)
const initialTrigger = computed(() => isBreakthroughTrigger(initialLevel.value, props.stages))
const targetTrigger = computed(() => isBreakthroughTrigger(targetLevel.value, props.stages))

const initialChecked = computed({
  get: () =>
    initialTrigger.value
      ? initialCap.value > initialLevel.value
      : initialLevel.value > firstTriggerLevel.value,
  set: (checked: boolean) => {
    const stage = props.stages.find((item) => item.triggerLevel === initialLevel.value)
    if (stage) initialCap.value = checked ? stage.unlockMaxLevel : stage.triggerLevel
  },
})

const targetChecked = computed({
  get: () =>
    targetTrigger.value
      ? targetCap.value > targetLevel.value
      : targetLevel.value > firstTriggerLevel.value,
  set: (checked: boolean) => {
    const stage = props.stages.find((item) => item.triggerLevel === targetLevel.value)
    if (stage) targetCap.value = checked ? stage.unlockMaxLevel : stage.triggerLevel
  },
})

function normalizeTarget() {
  if (targetLevel.value >= initialLevel.value && targetCap.value >= initialCap.value) return

  targetLevel.value = initialLevel.value
  targetCap.value = initialCap.value
}

watch(initialLevel, (value) => {
  const level = normalizeBreakthroughLevel(value)
  if (level !== value) {
    initialLevel.value = level
    return
  }

  initialCap.value = chooseBreakthroughCap(level, initialCap.value, props.stages)
  normalizeTarget()
})

watch(targetLevel, (value) => {
  const level = normalizeBreakthroughLevel(value)
  if (level !== value) {
    targetLevel.value = level
    return
  }

  targetCap.value = chooseBreakthroughCap(level, targetCap.value, props.stages)
  normalizeTarget()
})

watch(initialCap, normalizeTarget)
watch(targetCap, normalizeTarget)
watch(
  () => props.stages,
  () => {
    initialCap.value = chooseBreakthroughCap(initialLevel.value, initialCap.value, props.stages)
    targetCap.value = chooseBreakthroughCap(targetLevel.value, targetCap.value, props.stages)
    normalizeTarget()
  },
)

const anchors = computed<CostItem[]>(() => props.stages[props.stages.length - 1]?.costItems ?? [])

const items = computed<CostItem[]>(() =>
  mergeMaterials(
    collectBreakthroughMaterials(props.stages, initialCap.value, targetCap.value),
    anchors.value,
  ),
)
</script>

<template>
  <section class="breakthrough-calculator">
    <h2 v-if="title" class="breakthrough-calculator__title">{{ title }}</h2>

    <div class="breakthrough-calculator__groups">
      <div class="breakthrough-calculator__group">
        <span class="breakthrough-calculator__label">初始等级</span>
        <input
          v-model.number="initialLevel"
          class="breakthrough-calculator__input"
          type="number"
          min="1"
          max="90"
          step="1"
        />
        <label class="breakthrough-calculator__check" :class="{ 'is-disabled': !initialTrigger }">
          <input v-model="initialChecked" type="checkbox" :disabled="!initialTrigger" />
          <span>突破后</span>
        </label>
      </div>

      <div class="breakthrough-calculator__group">
        <span class="breakthrough-calculator__label">目标等级</span>
        <input
          v-model.number="targetLevel"
          class="breakthrough-calculator__input"
          type="number"
          min="1"
          max="90"
          step="1"
        />
        <label class="breakthrough-calculator__check" :class="{ 'is-disabled': !targetTrigger }">
          <input v-model="targetChecked" type="checkbox" :disabled="!targetTrigger" />
          <span>突破后</span>
        </label>
      </div>
    </div>

    <MaterialList v-if="items.length > 0" :items="items" />
    <p v-else class="breakthrough-calculator__empty">当前区间无需材料</p>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;

.breakthrough-calculator {
  display: flex;
  flex-direction: column;
  gap: $space-3;
}

.breakthrough-calculator__title {
  color: $color-text-primary;
  font-size: $font-size-lg;
}

.breakthrough-calculator__groups {
  display: flex;
  flex-direction: column;
  gap: $space-2;
}

.breakthrough-calculator__group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $space-2;
}

.breakthrough-calculator__label {
  min-width: 64px;
  color: $color-text-secondary;
  font-size: $font-size-sm;
}

.breakthrough-calculator__input {
  width: 56px;
  padding: 2px 6px;
  color: $color-text-primary;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-sm;

  &:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: 2px;
  }
}

.breakthrough-calculator__check {
  display: inline-flex;
  align-items: center;
  gap: $space-1;
  color: $color-text-secondary;
  font-size: $font-size-sm;
  cursor: pointer;

  &.is-disabled {
    color: $color-text-muted;
    cursor: default;
  }

  input {
    width: 16px;
    height: 16px;
    accent-color: $color-accent;
    cursor: pointer;

    &:disabled {
      cursor: default;
    }

    &:focus-visible {
      outline: 2px solid $color-accent;
      outline-offset: 2px;
    }
  }
}

.breakthrough-calculator__empty {
  color: $color-text-muted;
  font-size: $font-size-sm;
}
</style>
