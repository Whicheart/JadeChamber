<script setup lang="ts">
import type { CostItem } from '../types'
import { buildImageUrl } from '../utils/imageUrl'

defineProps<{
  items: CostItem[]
}>()

function iconUrl(item: CostItem): string | undefined {
  return buildImageUrl('UI_ItemIcon', item.iconName)
}
</script>

<template>
  <div class="material-list">
    <div
      v-for="item in items"
      :key="item.id ?? item.name ?? ''"
      class="material-list__item"
      :data-name="item.name"
    >
      <img
        v-if="item.iconName"
        class="material-list__icon"
        :src="iconUrl(item)"
        alt=""
        loading="lazy"
      />
      <span v-else class="material-list__placeholder">{{ (item.name ?? '?').slice(0, 1) }}</span>
      <span class="material-list__count">{{ item.count ?? 0 }}</span>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;

.material-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(56px, 1fr));
  gap: $space-2;
}

.material-list__item {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1;
  overflow: visible;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-md;

  &::after {
    position: absolute;
    bottom: calc(100% + 6px);
    left: 50%;
    z-index: 10;
    padding: 2px $space-2;
    color: $color-text-primary;
    font-size: $font-size-xs;
    white-space: nowrap;
    background-color: $color-bg-overlay;
    border: 1px solid $color-border;
    border-radius: $radius-sm;
    content: attr(data-name);
    opacity: 0;
    pointer-events: none;
    transform: translateX(-50%);
    transition: opacity $transition-base;
  }

  &:hover::after {
    opacity: 1;
  }
}

.material-list__icon {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: inherit;
}

.material-list__placeholder {
  color: $color-text-muted;
  font-size: $font-size-sm;
}

.material-list__count {
  position: absolute;
  right: 2px;
  bottom: 2px;
  padding: 0 3px;
  color: $color-text-primary;
  font-size: $font-size-xs;
  background-color: rgba(0, 0, 0, 0.65);
  border-radius: $radius-sm;
}
</style>
