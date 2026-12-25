<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { deleteArtifact, getArtifactBackpack } from '../../api/artifact'
import { ApiError } from '../../api/http'
import ArtifactCard from '../../components/ArtifactCard.vue'
import FilterPanel from '../../components/FilterPanel.vue'
import FilterToggleButton from '../../components/FilterToggleButton.vue'
import { isUnboundUidError, useAccountStore } from '../../stores/account'
import type {
  ArtifactBackpackQuery,
  BackpackArtifactItem,
  BackpackArtifactListResponse,
  EquipType,
  FilterGroup,
  FilterSelection,
} from '../../types'
import { EQUIP_TYPE_OPTIONS } from '../../utils/accountFormat'
import { weaponRankOptions } from '../../utils/filterOptions'

const store = useAccountStore()

const backpack = ref<BackpackArtifactListResponse | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const deleteError = ref<string | null>(null)
const deletingId = ref<string | null>(null)
const confirmDeleteId = ref<string | null>(null)
const filtersOpen = ref(false)
const selection = ref<FilterSelection>({ setIds: [], ranks: [], equipTypes: [] })

let requestSeq = 0

const filterGroups = computed<FilterGroup[]>(() => [
  {
    key: 'setIds',
    name: '套装',
    buttons: (backpack.value?.setCounts ?? []).map((set) => ({
      label: set.setName ?? '未知套装',
      value: String(set.setId),
    })),
  },
  { key: 'ranks', name: '星级', buttons: weaponRankOptions },
  {
    key: 'equipTypes',
    name: '部位',
    buttons: EQUIP_TYPE_OPTIONS.map((option) => ({
      label: option.label,
      value: option.value,
    })),
  },
])

const hasFilters = computed(() =>
  Object.values(selection.value).some((values) => values.length > 0),
)

function buildQuery(): ArtifactBackpackQuery {
  const selected = selection.value

  return {
    setIds: (selected.setIds ?? []).map(Number).filter((value) => Number.isInteger(value)),
    ranks: (selected.ranks ?? []).map(Number).filter((value) => Number.isInteger(value)),
    equipTypes: (selected.equipTypes ?? []) as EquipType[],
  }
}

async function load() {
  const token = store.token
  const uid = store.currentUid
  const seq = ++requestSeq

  if (!token || uid === null) {
    backpack.value = null
    loading.value = false
    error.value = null
    return
  }

  loading.value = true
  error.value = null

  try {
    const result = await getArtifactBackpack(token, uid, buildQuery())
    if (seq !== requestSeq) return

    backpack.value = result
  } catch (err) {
    if (seq !== requestSeq) return

    backpack.value = null
    error.value = err instanceof Error ? err.message : '获取圣遗物背包失败'

    if (isUnboundUidError(err)) {
      try {
        await store.syncAccountSummary()
      } catch (syncErr) {
        error.value = syncErr instanceof Error ? syncErr.message : '刷新账号信息失败'
      }
    }
  } finally {
    if (seq === requestSeq) loading.value = false
  }
}

function updateSelection(value: FilterSelection) {
  selection.value = value
  confirmDeleteId.value = null
  deleteError.value = null
  void load()
}

function requestDelete(item: BackpackArtifactItem) {
  if (deletingId.value) return

  if (confirmDeleteId.value !== item.id) {
    confirmDeleteId.value = item.id
    deleteError.value = null
    return
  }

  void performDelete(item.id)
}

async function performDelete(id: string) {
  const token = store.token
  const uid = store.currentUid
  if (!token || uid === null) return

  deletingId.value = id
  deleteError.value = null

  try {
    await deleteArtifact(token, uid, id)
    confirmDeleteId.value = null
    await load()
  } catch (err) {
    deleteError.value = err instanceof Error ? err.message : '删除圣遗物失败'

    if (err instanceof ApiError && err.status === 404 && err.message === '圣遗物不存在') {
      confirmDeleteId.value = null
      await load()
    } else if (isUnboundUidError(err)) {
      try {
        await store.syncAccountSummary()
      } catch (syncErr) {
        deleteError.value = syncErr instanceof Error ? syncErr.message : '刷新账号信息失败'
      }
    }
  } finally {
    deletingId.value = null
  }
}

watch(
  () => [store.activeAccountId, store.currentUid],
  () => {
    selection.value = { setIds: [], ranks: [], equipTypes: [] }
    confirmDeleteId.value = null
    deleteError.value = null
    void load()
  },
  { immediate: true },
)

watch(
  () => store.dataVersion,
  () => {
    confirmDeleteId.value = null
    void load()
  },
)
</script>

<template>
  <section class="artifact-backpack">
    <div class="artifact-backpack__header">
      <h2 class="artifact-backpack__title">圣遗物背包</h2>
      <FilterToggleButton :expanded="filtersOpen" @toggle="filtersOpen = !filtersOpen" />
    </div>

    <Transition name="filter-panel">
      <FilterPanel
        v-if="filtersOpen"
        :model-value="selection"
        :groups="filterGroups"
        @update:model-value="updateSelection"
      />
    </Transition>

    <p v-if="store.currentUid === null" class="artifact-backpack__state">
      当前账号还没有可查看的 UID，请先绑定 UID。
    </p>

    <template v-else>
      <div v-if="backpack?.setCounts?.length" class="artifact-backpack__sets">
        <span v-for="set in backpack.setCounts" :key="set.setId" class="artifact-backpack__set">
          {{ set.setName ?? '未知套装' }} ×{{ set.count }}
        </span>
      </div>

      <p v-if="deleteError" class="artifact-backpack__error">{{ deleteError }}</p>

      <p v-if="loading" class="artifact-backpack__state">加载中…</p>

      <p v-else-if="error" class="artifact-backpack__state artifact-backpack__state--error">
        {{ error }}
      </p>

      <p v-else-if="!backpack?.artifacts?.length" class="artifact-backpack__state">
        {{ hasFilters ? '没有符合筛选条件的圣遗物。' : '背包中还没有圣遗物。' }}
      </p>

      <div v-else class="artifact-backpack__grid">
        <ArtifactCard
          v-for="artifact in backpack.artifacts"
          :key="artifact.id"
          :artifact="artifact"
          can-delete
          :deleting="deletingId === artifact.id"
          :confirming="confirmDeleteId === artifact.id"
          @delete="requestDelete(artifact)"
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

.artifact-backpack__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-3;
}

.artifact-backpack__title {
  color: $color-text-primary;
  font-size: $font-size-lg;
}

.artifact-backpack__state {
  padding: $space-6 0;
  color: $color-text-secondary;
  text-align: center;
}

.artifact-backpack__state--error {
  color: $color-danger;
}

.artifact-backpack__error {
  padding: $space-2 $space-3;
  color: $color-danger;
  font-size: $font-size-sm;
  background-color: rgba(217, 106, 106, 0.1);
  border: 1px solid rgba(217, 106, 106, 0.3);
  border-radius: $radius-md;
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
