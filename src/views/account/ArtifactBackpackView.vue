<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'

import { getArtifactBackpack } from '../../api/artifact'
import ArtifactCard from '../../components/ArtifactCard.vue'
import { useAccountStore } from '../../stores/account'
import type { ArtifactBackpackResponse } from '../../types'
import { formatStatus } from '../../utils/accountFormat'

const store = useAccountStore()

const backpack = ref<ArtifactBackpackResponse | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const statusText = computed(() => formatStatus(store.primaryBinding?.status))

async function load() {
  const bindingId = store.primaryBinding?.id

  if (!bindingId) {
    backpack.value = null
    return
  }

  loading.value = true
  error.value = null

  try {
    backpack.value = await getArtifactBackpack(bindingId)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '获取圣遗物背包失败'
  } finally {
    loading.value = false
  }
}

onMounted(() => void load())

watch(
  () => store.primaryBindingId,
  () => void load(),
)
</script>

<template>
  <section class="artifact-backpack">
    <h2 class="artifact-backpack__title">圣遗物背包</h2>

    <p v-if="statusText" class="artifact-backpack__notice">{{ statusText }}</p>

    <p v-if="loading" class="artifact-backpack__state">加载中…</p>

    <p v-else-if="error" class="artifact-backpack__state artifact-backpack__state--error">
      {{ error }}
    </p>

    <template v-else>
      <div v-if="backpack?.sets?.length" class="artifact-backpack__sets">
        <span v-for="set in backpack.sets" :key="set.setName" class="artifact-backpack__set">
          {{ set.setName ?? '未知套装' }} ×{{ set.count ?? 0 }}
        </span>
      </div>

      <p v-if="!backpack?.artifacts?.length" class="artifact-backpack__state">
        没有可展示的圣遗物。当前背包由展示柜角色已装备的圣遗物填充。
      </p>

      <div v-else class="artifact-backpack__grid">
        <ArtifactCard
          v-for="(artifact, index) in backpack.artifacts"
          :key="`${artifact.setId}-${artifact.slot}-${index}`"
          :artifact="artifact"
          show-character
        />
      </div>
    </template>
  </section>
</template>

<style lang="scss" scoped>
@use '../../styles/variables' as *;

.artifact-backpack {
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.artifact-backpack__title {
  color: $color-text-primary;
  font-size: $font-size-lg;
}

.artifact-backpack__notice {
  padding: $space-2 $space-3;
  color: $color-warning;
  font-size: $font-size-sm;
  background-color: rgba(224, 182, 92, 0.1);
  border: 1px solid rgba(224, 182, 92, 0.3);
  border-radius: $radius-md;
}

.artifact-backpack__state {
  padding: $space-6 0;
  color: $color-text-secondary;
  text-align: center;
}

.artifact-backpack__state--error {
  color: $color-danger;
}

.artifact-backpack__sets {
  display: flex;
  flex-wrap: wrap;
  gap: $space-2;
}

.artifact-backpack__set {
  padding: $space-1 $space-3;
  color: $color-text-secondary;
  font-size: $font-size-xs;
  background-color: $color-bg-raised;
  border: 1px solid $color-border;
  border-radius: $radius-full;
}

.artifact-backpack__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: $space-3;
}
</style>
