<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import type { BackpackArtifactItem, PanelArtifact } from '../types'
import { getArtifactIcon } from '../utils/accountImage'
import { formatEquipType, formatPanelStat } from '../utils/accountFormat'

const props = withDefaults(
  defineProps<{
    artifact: PanelArtifact | BackpackArtifactItem
    canDelete?: boolean
    deleting?: boolean
    confirming?: boolean
  }>(),
  {
    canDelete: false,
    deleting: false,
    confirming: false,
  },
)

const emit = defineEmits<{
  delete: []
}>()

const broken = ref(false)
const iconUrl = computed(() => getArtifactIcon(props.artifact.iconName))
const stars = computed(() => {
  const count = Math.min(Math.max(Math.trunc(props.artifact.rankLevel), 0), 5)
  return count > 0 ? '★'.repeat(count) : '—'
})

watch(
  () => props.artifact.iconName,
  () => {
    broken.value = false
  },
)

function deleteButtonText(): string {
  if (props.deleting) return '删除中…'
  if (props.confirming) return '确认删除'
  return '删除'
}
</script>

<template>
  <article class="artifact-card">
    <header class="artifact-card__header">
      <span class="artifact-card__media">
        <img
          v-if="iconUrl && !broken"
          class="artifact-card__image"
          :src="iconUrl"
          alt=""
          loading="lazy"
          @error="broken = true"
        />
        <span v-else class="artifact-card__placeholder">{{
          artifact.pieceName?.slice(0, 1) ?? artifact.setName?.slice(0, 1) ?? '?'
        }}</span>
      </span>

      <span class="artifact-card__heading">
        <span class="artifact-card__name">{{ artifact.pieceName ?? '未知圣遗物' }}</span>
        <span class="artifact-card__set">{{ artifact.setName ?? '未知套装' }}</span>
        <span class="artifact-card__meta">
          {{ formatEquipType(artifact.equipType) }} · {{ stars }} · +{{ artifact.level }}
        </span>
      </span>
    </header>

    <dl class="artifact-card__stats">
      <div class="artifact-card__main">
        <dt>{{ artifact.mainStat.name || '主词条' }}</dt>
        <dd>{{ formatPanelStat(artifact.mainStat) }}</dd>
      </div>
      <div
        v-for="(stat, index) in artifact.substats ?? []"
        :key="`${stat.propType}-${index}`"
        class="artifact-card__sub"
      >
        <dt>{{ stat.name || '未知属性' }}</dt>
        <dd>{{ formatPanelStat(stat) }}</dd>
      </div>
    </dl>

    <button
      v-if="canDelete"
      type="button"
      class="artifact-card__delete"
      :disabled="deleting"
      @click="emit('delete')"
    >
      {{ deleteButtonText() }}
    </button>
  </article>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;

.artifact-card {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  padding: $space-3;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-md;
}

.artifact-card__header {
  display: flex;
  align-items: center;
  gap: $space-3;
}

.artifact-card__media {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  overflow: hidden;
  background-color: $color-bg-base;
  border: 1px solid $color-border;
  border-radius: $radius-sm;
}

.artifact-card__image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.artifact-card__placeholder {
  color: $color-text-muted;
  font-size: $font-size-lg;
}

.artifact-card__heading {
  display: flex;
  flex-direction: column;
  gap: $space-1;
  min-width: 0;
}

.artifact-card__name {
  overflow: hidden;
  color: $color-text-primary;
  font-size: $font-size-sm;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.artifact-card__set,
.artifact-card__meta {
  overflow: hidden;
  color: $color-text-muted;
  font-size: $font-size-xs;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.artifact-card__stats {
  display: flex;
  flex-direction: column;
  gap: $space-1;
  margin: 0;
  font-size: $font-size-xs;
}

.artifact-card__main,
.artifact-card__sub {
  display: flex;
  justify-content: space-between;
  gap: $space-2;
  margin: 0;

  dt {
    color: $color-text-muted;
  }

  dd {
    margin: 0;
    color: $color-text-primary;
  }
}

.artifact-card__main {
  padding-bottom: $space-1;
  border-bottom: 1px solid $color-border;

  dd {
    color: $color-accent;
  }
}

.artifact-card__delete {
  align-self: flex-end;
  padding: $space-1 $space-3;
  color: $color-danger;
  font: inherit;
  font-size: $font-size-xs;
  background-color: transparent;
  border: 1px solid rgba(217, 106, 106, 0.4);
  border-radius: $radius-full;
  cursor: pointer;

  &:hover {
    border-color: $color-danger;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  &:focus-visible {
    outline: 2px solid $color-accent;
    outline-offset: 2px;
  }
}
</style>
