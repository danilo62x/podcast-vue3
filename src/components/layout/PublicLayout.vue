<template>
  <div class="flex min-h-screen flex-col" :style="{ backgroundColor: 'var(--tx-body-bg)' }">
    <PublicNavbar />
    <main class="flex-1">
      <RouterView />
    </main>
    <PublicFooter />

    <!-- Espaço reservado para a barra fixa não cobrir o rodapé nem o banner. -->
    <div v-if="hasPlayer" aria-hidden="true" class="h-[72px] sm:h-[76px]" />

    <!-- O player fica fora do <main> para continuar tocando ao trocar de rota. -->
    <PlayerBar />
    <ToastStack />
    <CookieBanner :offset-px="hasPlayer ? 72 : 0" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import PublicNavbar from './PublicNavbar.vue'
import PublicFooter from './PublicFooter.vue'
import ToastStack from '@/components/ui/ToastStack.vue'
import CookieBanner from '@/components/ui/CookieBanner.vue'
import PlayerBar from '@/components/pc/PlayerBar.vue'
import { usePlayerStore } from '@/stores/player'

const player = usePlayerStore()
const hasPlayer = computed(() => player.episodeId !== null)
</script>
