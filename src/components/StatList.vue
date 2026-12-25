<script setup lang="ts">
defineProps<{
  items: { label: string; value: string }[]
}>()
</script>

<template>
  <dl v-if="items.length" class="stat-list">
    <div v-for="(item, index) in items" :key="`${item.label}-${index}`" class="stat-list__item">
      <dt class="stat-list__label">{{ item.label }}</dt>
      <dd class="stat-list__value">{{ item.value }}</dd>
    </div>
  </dl>
  <p v-else class="stat-list__empty">暂无属性</p>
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
  overflow-wrap: anywhere;
}

.stat-list__value {
  margin: 0;
  color: $color-text-primary;
  font-size: $font-size-sm;
}

.stat-list__empty {
  color: $color-text-muted;
  font-size: $font-size-sm;
}
</style>
