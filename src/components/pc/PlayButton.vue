<template>
  <button
    v-if="withLabel"
    type="button"
    :class="`inline-flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-medium transition ${base}`"
    @click="handleClick"
  >
    <IconBase :name="isPlaying ? 'pause' : 'play'" :size="18" />
    {{ isPlaying ? t('player.pause') : t('player.listen') }}
  </button>

  <button
    v-else
    type="button"
    :aria-label="isPlaying ? t('player.pause') : t('player.listen')"
    :title="isPlaying ? t('player.pause') : t('player.listen')"
    :class="`inline-flex shrink-0 items-center justify-center rounded-full transition ${DIM[size]} ${base}`"
    @click="handleClick"
  >
    <IconBase :name="isPlaying ? 'pause' : 'play'" :size="ICON[size]" />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePlayerStore } from '@/stores/player'
import type { Episode } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'

const props = withDefaults(
  defineProps<{
    episode: Episode
    size?: 'sm' | 'md' | 'lg'
    variant?: 'solid' | 'ghost'
    /** Mostra o rótulo "Ouvir" ao lado do ícone. */
    withLabel?: boolean
  }>(),
  { size: 'md', variant: 'solid', withLabel: false }
)

const DIM = { sm: 'h-9 w-9', md: 'h-11 w-11', lg: 'h-14 w-14' }
const ICON = { sm: 16, md: 20, lg: 24 }

const { t } = useI18n()
const player = usePlayerStore()

const isCurrent = computed(() => player.episodeId === props.episode.id)
const isPlaying = computed(() => isCurrent.value && player.playing)

const base = computed(() =>
  props.variant === 'solid'
    ? 'bg-brand-500 text-white hover:bg-brand-600'
    : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
)

function handleClick() {
  if (isCurrent.value) player.toggle()
  else player.load(props.episode.id, props.episode.durationSec, true)
}
</script>
