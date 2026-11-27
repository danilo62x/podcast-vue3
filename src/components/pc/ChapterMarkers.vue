<template>
  <div class="space-y-5">
    <div class="surface-card rounded-xl border p-4">
      <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p class="text-sm font-medium text-heading">{{ t('editor.audio.waveTitle') }}</p>
        <p class="text-xs text-muted">{{ t('editor.audio.dragHint') }}</p>
      </div>
      <Waveform
        :seed="seed"
        :duration-sec="durationSec"
        :position-sec="positionSec"
        :bars="140"
        :height="96"
        :on-seek="onSeek"
        :markers="sorted.map((c) => ({ id: c.id, startSec: c.startSec, title: c.title }))"
        :on-marker-move="onMove"
      />
      <div class="mt-2 flex items-center justify-between text-xs text-muted">
        <span>{{ formatClock(0) }}</span>
        <span class="font-mono">{{ formatClock(positionSec) }}</span>
        <span>{{ formatClock(durationSec) }}</span>
      </div>
    </div>

    <div class="space-y-2">
      <div
        v-for="chapter in sorted"
        :key="chapter.id"
        class="surface-card flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center"
      >
        <button
          type="button"
          :title="t('editor.audio.goTo')"
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-600"
          @click="onSeek(chapter.startSec)"
        >
          <IconBase name="play" :size="14" />
        </button>

        <input
          :value="chapter.title"
          :aria-label="t('editor.audio.chapterTitle')"
          class="focus-ring min-w-0 flex-1 rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
          @input="onRename(chapter.id, ($event.target as HTMLInputElement).value)"
        />

        <div class="flex shrink-0 items-center gap-2">
          <input
            type="range"
            :min="0"
            :max="Math.max(1, durationSec - 1)"
            :value="chapter.startSec"
            :aria-label="t('editor.audio.chapterStart')"
            class="h-1 w-28 cursor-pointer sm:w-36"
            @input="onMove(chapter.id, Number(($event.target as HTMLInputElement).value))"
          />
          <span class="w-16 shrink-0 text-right font-mono text-xs text-muted tabular-nums">
            {{ formatClock(chapter.startSec) }}
          </span>
          <button
            type="button"
            :aria-label="t('common.remove')"
            class="flex h-9 w-9 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
            @click="onRemove(chapter.id)"
          >
            <IconBase name="trash" :size="16" />
          </button>
        </div>
      </div>

      <button
        type="button"
        class="focus-ring inline-flex h-10 items-center gap-2 rounded-lg border border-dashed border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="onAdd()"
      >
        <IconBase name="plus" :size="16" />
        {{ t('editor.audio.addChapter') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { formatClock } from '@/lib/format'
import type { Chapter } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'
import Waveform from './Waveform.vue'

/**
 * Editor de capítulos: os marcadores são arrastáveis sobre a forma de onda e a
 * lista abaixo mostra o mesmo estado, sempre ordenada por tempo.
 */
const props = defineProps<{
  seed: string
  durationSec: number
  positionSec: number
  chapters: Chapter[]
  onMove: (chapterId: number, startSec: number) => void
  onRename: (chapterId: number, title: string) => void
  onRemove: (chapterId: number) => void
  onAdd: () => void
  onSeek: (sec: number) => void
}>()

const { t } = useI18n()

const sorted = computed(() => props.chapters.slice().sort((a, b) => a.startSec - b.startSec))
</script>
