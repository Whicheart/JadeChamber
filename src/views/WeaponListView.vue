<script setup lang="ts">
import { computed, onActivated } from 'vue'

import { getWeaponList } from '../api/weapon'
import FilterPanel from '../components/FilterPanel.vue'
import FilterToggleButton from '../components/FilterToggleButton.vue'
import SearchInput from '../components/SearchInput.vue'
import { useResourceList } from '../composables/useResourceList'
import ListLayout from '../layouts/ListLayout.vue'
import { getPreviousRoute } from '../router'
import type { FilterGroup, ListCardItem, WeaponBrief, WeaponListParams } from '../types'

defineOptions({ name: 'WeaponListView' })
import { weaponOptions, weaponRankOptions } from '../utils/filterOptions'
import { getWeaponCardImage, getWeaponIcon } from '../utils/weaponImage'

const filterGroups: FilterGroup[] = [
  { key: 'weaponTypes', name: '武器类型', buttons: weaponOptions },
  { key: 'ranks', name: '星级', buttons: weaponRankOptions },
]

const {
  searchText,
  filtersOpen,
  selection,
  items,
  loading,
  error,
  retry,
  handleSearchEnter,
  handleSelectionUpdate,
  reset,
} = useResourceList<WeaponBrief, WeaponListParams>({
  fetch: getWeaponList,
  buildParams: ({ name, selection: selected }) => ({
    name: name.trim() || undefined,
    weaponTypes: selected.weaponTypes?.length ? selected.weaponTypes : undefined,
    ranks: selected.ranks?.length ? selected.ranks.map(Number) : undefined,
  }),
  initialSelection: { weaponTypes: [], ranks: [] },
  errorMessage: '加载武器列表失败',
})

const cardItems = computed<ListCardItem[]>(() =>
  items.value.map((weapon) => ({
    name: weapon.name ?? '未知武器',
    image: getWeaponCardImage(weapon.gachaCardName),
    mobileImage: getWeaponIcon(weapon.iconName),
    ratio: 0.5,
    fit: 'cover',
    position: 'center center',
    to: weapon.id ? `/weapons/${weapon.id}` : undefined,
  })),
)

let firstActivation = true

onActivated(() => {
  filtersOpen.value = false

  if (firstActivation) {
    firstActivation = false
    return
  }

  const from = getPreviousRoute()
  const fromDetail = typeof from?.name === 'string' && from.name.endsWith('-detail')

  if (!fromDetail) reset()
})
</script>

<template>
  <ListLayout title="武器" :items="cardItems" :loading="loading" :error="error" @retry="retry">
    <template #toolbar>
      <SearchInput
        v-model="searchText"
        class="weapon-list__search"
        placeholder="搜索武器名称"
        @enter="handleSearchEnter"
      />
      <FilterToggleButton :expanded="filtersOpen" @toggle="filtersOpen = !filtersOpen" />
    </template>
    <template #filters>
      <Transition name="filter-panel">
        <FilterPanel
          v-if="filtersOpen"
          :model-value="selection"
          :groups="filterGroups"
          @update:model-value="handleSelectionUpdate"
        />
      </Transition>
    </template>
  </ListLayout>
</template>

<style lang="scss" scoped>
@use '../styles/variables' as *;

.weapon-list__search {
  flex: 1;
  min-width: 0;
}
</style>
