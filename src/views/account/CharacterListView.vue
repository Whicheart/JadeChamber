<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'

import { getCharacters } from '../../api/character'
import CharacterCard from '../../components/CharacterCard.vue'
import { useAccountStore } from '../../stores/account'
import type { CharacterBrief } from '../../types'
import { formatStatus } from '../../utils/accountFormat'

const store = useAccountStore()

const characters = ref<CharacterBrief[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const statusText = computed(() => formatStatus(store.primaryBinding?.status))

async function load() {
  const bindingId = store.primaryBinding?.id

  if (!bindingId) {
    characters.value = []
    return
  }

  loading.value = true
  error.value = null

  try {
    characters.value = await getCharacters(bindingId)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '获取角色列表失败'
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
  <section class="character-list">
    <h2 class="character-list__title">角色练度</h2>

    <p v-if="statusText" class="character-list__notice">{{ statusText }}</p>

    <p v-if="loading" class="character-list__state">加载中…</p>

    <p v-else-if="error" class="character-list__state character-list__state--error">{{ error }}</p>

    <p v-else-if="characters.length === 0" class="character-list__state">
      没有可展示的角色。展示柜未公开时，请在游戏中开启展示柜。
    </p>

    <div v-else class="character-list__grid">
      <CharacterCard
        v-for="character in characters"
        :key="character.avatarId"
        :character="character"
        :to="`/account/characters/${character.avatarId}`"
      />
    </div>
  </section>
</template>

<style lang="scss" scoped>
@use '../../styles/variables' as *;

.character-list {
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.character-list__title {
  color: $color-text-primary;
  font-size: $font-size-lg;
}

.character-list__notice {
  padding: $space-2 $space-3;
  color: $color-warning;
  font-size: $font-size-sm;
  background-color: rgba(224, 182, 92, 0.1);
  border: 1px solid rgba(224, 182, 92, 0.3);
  border-radius: $radius-md;
}

.character-list__state {
  padding: $space-6 0;
  color: $color-text-secondary;
  text-align: center;
}

.character-list__state--error {
  color: $color-danger;
}

.character-list__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: $space-3;
}
</style>
