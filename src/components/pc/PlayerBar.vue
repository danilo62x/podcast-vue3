<template>
  <div v-if="episode" class="surface-header fixed inset-x-0 bottom-0 z-50 border-t shadow-theme-lg">
    <!-- Progresso fino — é o que aparece no celular no lugar da onda. -->
    <div class="h-[3px] w-full bg-gray-200 sm:hidden dark:bg-gray-800">
      <div class="h-full bg-brand-500" :style="{ width: `${progress}%` }" />
    </div>

    <div class="mx-auto flex max-w-7xl items-center gap-3 px-3 py-2.5 sm:px-6 lg:px-8">
      <RouterLink :to="`/episodio/${episode.slug}`" class="flex min-w-0 items-center gap-3">
        <img :src="pcImage(episode.coverSeed, 96, 96)" alt="" class="h-11 w-11 shrink-0 rounded-lg object-cover" />
        <span class="min-w-0">
          <span class="block truncate text-sm font-semibold text-heading">{{ episode.title }}</span>
          <span class="block truncate text-xs text-muted">
            {{ chapter ? chapter.title : t('player.noChapter') }}
          </span>
        </span>
      </RouterLink>

      <div class="ml-auto flex items-center gap-1 sm:gap-2">
        <button
          type="button"
          :aria-label="t('player.back15')"
          :title="t('player.back15')"
          class="hidden h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 sm:flex dark:hover:bg-gray-800"
          @click="player.skip(-15)"
        >
          <IconBase name="skip-back" :size="18" />
        </button>
        <button
          type="button"
          :aria-label="player.playing ? t('player.pause') : t('player.play')"
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white transition hover:bg-brand-600"
          @click="player.toggle()"
        >
          <IconBase :name="player.playing ? 'pause' : 'play'" :size="20" />
        </button>
        <button
          type="button"
          :aria-label="t('player.forward15')"
          :title="t('player.forward15')"
          class="hidden h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 sm:flex dark:hover:bg-gray-800"
          @click="player.skip(15)"
        >
          <IconBase name="skip-forward" :size="18" />
        </button>
      </div>

      <div class="hidden min-w-0 flex-1 items-center gap-3 sm:flex">
        <span class="shrink-0 font-mono text-xs text-muted tabular-nums">
          {{ formatClock(player.positionSec) }}
        </span>
        <Waveform
          :seed="episode.slug"
          :duration-sec="episode.durationSec"
          :position-sec="player.positionSec"
          :bars="72"
          :height="28"
          :on-seek="onSeek"
          class-name="min-w-0 flex-1"
        />
        <span class="shrink-0 font-mono text-xs text-muted tabular-nums">
          {{ formatClock(episode.durationSec) }}
        </span>
      </div>

      <div class="flex shrink-0 items-center gap-1 sm:gap-2">
        <button
          type="button"
          :title="t('player.speed')"
          :aria-label="t('player.speed')"
          class="flex h-9 min-w-11 items-center justify-center gap-1 rounded-lg border border-themed px-2 text-xs font-semibold text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="player.cycleSpeed()"
        >
          <IconBase name="gauge" :size="14" />
          {{ player.speed }}x
        </button>

        <div class="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            :aria-label="t('player.volume')"
            class="flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:text-heading"
            @click="player.toggleMute()"
          >
            <IconBase :name="player.muted || player.volume === 0 ? 'volume-x' : 'volume'" :size="18" />
          </button>
          <input
            type="range"
            :min="0"
            :max="100"
            :value="Math.round((player.muted ? 0 : player.volume) * 100)"
            :aria-label="t('player.volume')"
            class="h-1 w-20 cursor-pointer"
            @input="player.setVolume(Number(($event.target as HTMLInputElement).value) / 100)"
          />
        </div>

        <button
          type="button"
          :aria-label="t('player.close')"
          :title="t('player.close')"
          class="flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:text-heading"
          @click="player.close()"
        >
          <IconBase name="x" :size="18" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePlayerStore } from '@/stores/player'
import { usePodcastStore } from '@/stores/podcast'
import { chapterAt, episodeById } from '@/data/query'
import { pcImage } from '@/data/mock'
import { formatClock } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import Waveform from './Waveform.vue'

/**
 * Barra fixa no rodapé do site público. Não existe arquivo de áudio: a posição
 * avança por um `setInterval` de 1s enquanto tocando, multiplicado pela
 * velocidade escolhida. O intervalo é limpo ao pausar e ao desmontar.
 */
const { t } = useI18n()
const podcast = usePodcastStore()
const player = usePlayerStore()

const episode = computed(() =>
  player.episodeId === null ? undefined : episodeById(podcast.episodes, player.episodeId)
)

const chapter = computed(() => (episode.value ? chapterAt(episode.value.chapters, player.positionSec) : undefined))
const progress = computed(() =>
  episode.value && episode.value.durationSec ? (player.positionSec / episode.value.durationSec) * 100 : 0
)

const onSeek = (sec: number) => player.seek(sec)

// O temporizador é o "áudio" do template.
let timer: number | null = null

function clearTimer() {
  if (timer !== null) {
    window.clearInterval(timer)
    timer = null
  }
}

watch(
  () => player.playing && episode.value !== undefined,
  (active) => {
    clearTimer()
    if (active) timer = window.setInterval(() => player.tick(), 1000)
  },
  { immediate: true }
)

onUnmounted(clearTimer)
</script>
