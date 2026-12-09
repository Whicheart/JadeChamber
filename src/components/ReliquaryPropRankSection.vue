<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import type { RankLevel } from '../types'

import {
  buildAppendPropRows,
  buildMainPropRows,
  getRankMaxLevel,
  normalizeRank,
  pickAvailableRank,
  pickRankLevel,
  type PropValueMode,
} from '../utils/reliquaryPropRank'

interface CellPosition {
  row: number
  col: number
}

const props = defineProps<{
  rankLevels: RankLevel[]
  defaultRank?: number
}>()

const activeRank = ref(normalizeRank(props.defaultRank))
const mode = ref<PropValueMode>('brief')

const detailed = computed({
  get: () => mode.value === 'detailed',
  set: (value: boolean) => {
    mode.value = value ? 'detailed' : 'brief'
  },
})

const availableRanks = computed(() => {
  const ranks = props.rankLevels
    .map((item) => item.rankLevel)
    .filter((rank): rank is number => rank != null && Number.isFinite(rank))

  return [...new Set(ranks)].sort((left, right) => left - right)
})

const activeRankLevel = computed(() => pickRankLevel(props.rankLevels, activeRank.value))
const mainRows = computed(() => buildMainPropRows(activeRankLevel.value, mode.value))
const appendRows = computed(() => buildAppendPropRows(activeRankLevel.value, mode.value))

const mainColumns = computed(() => {
  const maxLevel = getRankMaxLevel(activeRankLevel.value?.rankLevel)

  return Array.from({ length: maxLevel + 1 }, (_, index) => index)
})

const appendColumns = computed(() => {
  const count = appendRows.value.reduce((max, row) => Math.max(max, row.values.length), 0)

  return Array.from({ length: count }, (_, index) => index + 1)
})

/** 单元格高亮：鼠标悬停临时生效，点选后锁定，再次点选同一格取消。 */
function createCellHighlight() {
  const hover = ref<CellPosition | null>(null)
  const locked = ref<CellPosition | null>(null)
  const active = computed(() => hover.value ?? locked.value)

  function enter(event: Event, row: number, col: number) {
    const pointerType = (event as PointerEvent).pointerType
    if (pointerType && pointerType !== 'mouse') return

    hover.value = { row, col }
  }

  function leave() {
    hover.value = null
  }

  function select(row: number, col: number) {
    const current = locked.value
    locked.value = current && current.row === row && current.col === col ? null : { row, col }
  }

  function clear() {
    hover.value = null
    locked.value = null
  }

  function isRow(row: number): boolean {
    return active.value?.row === row
  }

  function isCol(col: number): boolean {
    return active.value?.col === col
  }

  function isCross(row: number, col: number): boolean {
    return active.value?.row === row && active.value?.col === col
  }

  return { enter, leave, select, clear, isRow, isCol, isCross }
}

const mainCells = createCellHighlight()
const appendCells = createCellHighlight()

watch(
  [() => props.defaultRank, availableRanks],
  () => {
    activeRank.value = pickAvailableRank(normalizeRank(props.defaultRank), availableRanks.value)
    mainCells.clear()
    appendCells.clear()
  },
  { immediate: true },
)

watch(activeRank, () => {
  mainCells.clear()
  appendCells.clear()
})
</script>

<template>
  <section class="reliquary-prop-rank">
    <h2 class="reliquary-prop-rank__title">词条档位</h2>

    <template v-if="availableRanks.length">
      <div class="reliquary-prop-rank__toolbar">
        <div class="reliquary-prop-rank__group">
          <button
            v-for="rank in availableRanks"
            :key="rank"
            type="button"
            class="reliquary-prop-rank__option"
            :class="{ 'is-active': rank === activeRank }"
            @click="activeRank = rank"
          >
            {{ rank }} 星
          </button>
        </div>

        <label class="reliquary-prop-rank__mode">
          <span class="reliquary-prop-rank__mode-text">
            {{ mode === 'brief' ? '简略' : '详细' }}
          </span>
          <input v-model="detailed" type="checkbox" class="reliquary-prop-rank__mode-input" />
          <span class="reliquary-prop-rank__mode-track">
            <span class="reliquary-prop-rank__mode-thumb"></span>
          </span>
        </label>
      </div>

      <h3 class="reliquary-prop-rank__subtitle">主词条</h3>

      <div class="reliquary-prop-rank__scroll" @pointerleave="mainCells.leave()">
        <table class="reliquary-prop-rank__table">
          <thead>
            <tr>
              <th class="reliquary-prop-rank__corner">词条</th>
              <th
                v-for="level in mainColumns"
                :key="level"
                :class="{ 'is-head-col': mainCells.isCol(level) }"
              >
                {{ level }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, rowIndex) in mainRows" :key="row.propType || row.label">
              <th
                class="reliquary-prop-rank__label"
                :class="{ 'is-head-row': mainCells.isRow(rowIndex) }"
              >
                {{ row.label }}
              </th>
              <td
                v-for="(value, colIndex) in row.values"
                :key="colIndex"
                :class="{
                  'is-dim-row': mainCells.isRow(rowIndex),
                  'is-dim-col': mainCells.isCol(colIndex),
                  'is-cross': mainCells.isCross(rowIndex, colIndex),
                }"
                @pointerenter="mainCells.enter($event, rowIndex, colIndex)"
                @click="mainCells.select(rowIndex, colIndex)"
              >
                {{ value }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3 class="reliquary-prop-rank__subtitle">副词条</h3>

      <div class="reliquary-prop-rank__scroll" @pointerleave="appendCells.leave()">
        <table class="reliquary-prop-rank__table">
          <thead>
            <tr>
              <th class="reliquary-prop-rank__corner">词条</th>
              <th
                v-for="column in appendColumns"
                :key="column"
                :class="{ 'is-head-col': appendCells.isCol(column - 1) }"
              >
                {{ column }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, rowIndex) in appendRows" :key="row.propType || row.label">
              <th
                class="reliquary-prop-rank__label"
                :class="{ 'is-head-row': appendCells.isRow(rowIndex) }"
              >
                {{ row.label }}
              </th>
              <td
                v-for="(value, colIndex) in row.values"
                :key="colIndex"
                :class="{
                  'is-dim-row': appendCells.isRow(rowIndex),
                  'is-dim-col': appendCells.isCol(colIndex),
                  'is-cross': appendCells.isCross(rowIndex, colIndex),
                }"
                @pointerenter="appendCells.enter($event, rowIndex, colIndex)"
                @click="appendCells.select(rowIndex, colIndex)"
              >
                {{ value }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <p v-else class="reliquary-prop-rank__empty">暂无词条档位数据</p>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;
@use '../styles/mixins' as *;

$highlight-strong: rgba(211, 169, 92, 0.22);
$highlight-soft: rgba(211, 169, 92, 0.08);

.reliquary-prop-rank {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  padding: $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.reliquary-prop-rank__title {
  color: $color-text-primary;
  font-size: $font-size-lg;
}

.reliquary-prop-rank__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: $space-3;
}

.reliquary-prop-rank__group {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
}

.reliquary-prop-rank__option {
  padding: $space-1 $space-3;
  color: $color-text-secondary;
  font-size: $font-size-sm;
  background: transparent;
  border: 1px solid $color-border;
  border-radius: $radius-full;
  cursor: pointer;
  transition:
    color $transition-fast,
    border-color $transition-fast,
    background-color $transition-fast;

  &:hover {
    color: $color-text-primary;
    border-color: $color-accent;
  }

  &.is-active {
    color: $color-accent;
    background-color: $color-accent-soft;
    border-color: $color-accent;
  }

  &:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: 2px;
  }
}

.reliquary-prop-rank__mode {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: $space-2;
  cursor: pointer;
}

.reliquary-prop-rank__mode-text {
  color: $color-text-secondary;
  font-size: $font-size-sm;
}

.reliquary-prop-rank__mode-input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.reliquary-prop-rank__mode-track {
  position: relative;
  display: block;
  width: 40px;
  height: 22px;
  background-color: $color-bg-overlay;
  border: 1px solid $color-border;
  border-radius: $radius-full;
  transition: background-color $transition-base;
}

.reliquary-prop-rank__mode-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  background-color: $color-text-primary;
  border-radius: $radius-full;
  transition: transform $transition-base;
}

.reliquary-prop-rank__mode-input:checked + .reliquary-prop-rank__mode-track {
  background-color: $color-accent;
  border-color: $color-accent;
}

.reliquary-prop-rank__mode-input:checked
  + .reliquary-prop-rank__mode-track
  .reliquary-prop-rank__mode-thumb {
  transform: translateX(18px);
}

.reliquary-prop-rank__mode-input:focus-visible + .reliquary-prop-rank__mode-track {
  outline: 2px solid $color-accent;
  outline-offset: 2px;
}

.reliquary-prop-rank__subtitle {
  color: $color-text-secondary;
  font-size: $font-size-sm;
}

.reliquary-prop-rank__scroll {
  overflow-x: auto;
}

.reliquary-prop-rank__table {
  width: max-content;
  min-width: 100%;
  font-size: $font-size-xs;
  border-collapse: collapse;

  th,
  td {
    padding: 4px $space-2;
    color: $color-text-secondary;
    text-align: center;
    white-space: nowrap;
    border-bottom: 1px solid $color-border;
  }

  thead th {
    color: $color-text-muted;
  }

  .is-dim-row,
  .is-dim-col {
    background-color: $highlight-soft;
  }

  .is-head-row,
  .is-head-col {
    color: $color-accent;
    background-color: $highlight-strong;
  }

  .is-head-row {
    background-color: $color-bg-raised;
    background-image: linear-gradient($highlight-strong, $highlight-strong);
  }

  .is-cross {
    color: $color-accent;
    background-color: $highlight-strong;
    box-shadow: inset 0 0 0 1px $color-accent;
  }
}

.reliquary-prop-rank__corner,
.reliquary-prop-rank__label {
  position: sticky;
  left: 0;
  z-index: 1;
  min-width: 72px;
  color: $color-text-primary;
  text-align: left;
  background-color: $color-bg-raised;
}

.reliquary-prop-rank__corner {
  z-index: 2;
}

.reliquary-prop-rank__empty {
  color: $color-text-muted;
  font-size: $font-size-sm;
}

@include media-up('md') {
  .reliquary-prop-rank__table {
    font-size: $font-size-sm;
  }
}
</style>
