<script setup lang="ts">
defineProps<{
  items: Array<{ label: string; value: string }>
}>()
</script>

<template>
  <section v-if="items.length" class="monster-resistance">
    <h2 class="monster-resistance__title">抗性</h2>

    <dl class="monster-resistance__list">
      <div v-for="item in items" :key="item.label" class="monster-resistance__item">
        <dt>{{ item.label }}</dt>
        <dd>{{ item.value }}</dd>
      </div>
    </dl>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;
@use '../styles/mixins' as *;

.monster-resistance {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  padding: $space-4;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
}

.monster-resistance__title {
  color: $color-text-primary;
  font-size: $font-size-lg;
}

.monster-resistance__list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: $space-2;
  margin: 0;
}

.monster-resistance__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-2;
  padding: $space-1 $space-2;
  font-size: $font-size-sm;
  background-color: $color-bg-base;
  border: 1px solid $color-border;
  border-radius: $radius-sm;

  dt {
    color: $color-text-muted;
  }

  dd {
    margin: 0;
    color: $color-text-primary;
  }
}

@include media-up('md') {
  .monster-resistance__list {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
