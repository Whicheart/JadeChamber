<script setup lang="ts">
import { computed, ref } from 'vue'

import type { ArtifactCardItem } from '../types'
import { getArtifactIcon } from '../utils/accountImage'
import { formatStatValue } from '../utils/accountFormat'

const props = withDefaults(
  defineProps<{
    artifact: ArtifactCardItem
    showCharacter?: boolean
  }>(),
  {
    showCharacter: false,
  },
)

const broken = ref(false)
const iconUrl = computed(() => getArtifactIcon(props.artifact.icon))
const stars = computed(() => '★'.repeat(Math.min(Math.max(props.artifact.rarity ?? 0, 0), 5)))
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
          artifact.setName?.slice(0, 1) ?? '?'
        }}</span>
      </span>

      <span class="artifact-card__heading">
        <span class="artifact-card__set">{{ artifact.setName ?? '未知套装' }}</span>
        <span class="artifact-card__meta">
          {{ artifact.slot ?? '未知部位' }} · {{ stars }} +{{ artifact.level ?? '—' }}
        </span>
      </span>
    </header>

    <dl class="artifact-card__stats">
      <div class="artifact-card__main">
        <dt>{{ artifact.mainStat?.label ?? '主词条' }}</dt>
        <dd>{{ formatStatValue(artifact.mainStat) }}</dd>
      </div>
      <div
        v-for="(stat, index) in artifact.substats ?? []"
        :key="stat.key ?? `${stat.label}-${index}`"
        class="artifact-card__sub"
      >
        <dt>{{ stat.label ?? '副词条' }}</dt>
        <dd>{{ formatStatValue(stat) }}</dd>
      </div>
    </dl>

    <p v-if="showCharacter && artifact.characterName" class="artifact-card__character">
      装备角色：{{ artifact.characterName }}
    </p>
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

.artifact-card__set {
  overflow: hidden;
  color: $color-text-primary;
  font-size: $font-size-sm;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.artifact-card__meta {
  color: $color-text-muted;
  font-size: $font-size-xs;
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

.artifact-card__character {
  color: $color-text-secondary;
  font-size: $font-size-xs;
}
</style>
