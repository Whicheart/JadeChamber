<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'

import { getCharacters } from '../../api/character'
import CharacterCard from '../../components/CharacterCard.vue'
import { isUnboundUidError, useAccountStore } from '../../stores/account'
import type { CharacterBrief } from '../../types'

const store = useAccountStore()

const characters = ref<CharacterBrief[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

let requestSeq = 0

async function load() {
  const token = store.token
  const uid = store.currentUid
  const seq = ++requestSeq

  if (!token || uid === null) {
    characters.value = []
    loading.value = false
    error.value = null
    return
  }

  loading.value = true
  error.value = null

  try {
    const result = await getCharacters(token, uid)
    if (seq !== requestSeq) return

    characters.value = result
  } catch (err) {
    if (seq !== requestSeq) return

    characters.value = []
    error.value = err instanceof Error ? err.message : '获取角色列表失败'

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

onMounted(() => {
  void load()
})

watch(
  () => store.dataKey,
  () => void load(),
)
</script>

<template>
  <section class="character-list">
    <h2 class="character-list__title">角色练度</h2>

    <p v-if="store.currentUid === null" class="character-list__state">
      当前账号还没有可查看的 UID，请先绑定 UID。
    </p>

    <p v-else-if="loading" class="character-list__state">加载中…</p>

    <p v-else-if="error" class="character-list__state character-list__state--error">
      {{ error }}
    </p>

    <p v-else-if="characters.length === 0" class="character-list__state">
      展示柜中暂无角色，可点击顶部“刷新当前 UID”获取最新数据。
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
