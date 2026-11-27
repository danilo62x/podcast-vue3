<template>
  <p v-if="!sorted.length" class="text-sm text-muted">{{ t('episode.noChapters') }}</p>

  <ol v-else class="flex flex-col gap-1">
    <li v-for="chapter in sorted" :key="chapter.id">
      <button
        type="button"
        :aria-current="current?.id === chapter.id ? 'true' : undefined"
        :class="`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${
          current?.id === chapter.id
            ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400'
            : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800'
        }`"
        @click="onSelect(chapter.startSec)"
      >
        <span
          :class="`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
            current?.id === chapter.id ? 'bg-brand-500 text-white' : 'bg-gray-100 text-muted dark:bg-gray-800'
          }`"
        >
          <IconBase :name="current?.id === chapter.id ? 'play' : 'clock'" :size="13" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block truncate text-sm font-medium">{{ chapter.title }}</span>
          <span class="block text-xs text-muted">
            {{ formatClock(chapter.startSec) }} – {{ formatClock(chapterEnd(sorted, chapter, durationSec)) }}
          </span>
        </span>
      </button>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { chapterAt, chapterEnd } from '@/data/query'
import { formatClock } from '@/lib/format'
import type { Chapter } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'

/** Capítulos clicáveis — o que contém o segundo atual fica destacado. */
const props = defineProps<{
  chapters: Chapter[]
  durationSec: number
  positionSec: number
  /** Clicar num capítulo salta a posição do player. */
  onSelect: (startSec: number) => void
}>()

const { t } = useI18n()

const sorted = computed(() => props.chapters.slice().sort((a, b) => a.startSec - b.startSec))
const current = computed(() => chapterAt(sorted.value, props.positionSec))
</script>
