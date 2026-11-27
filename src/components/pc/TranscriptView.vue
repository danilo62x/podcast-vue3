<template>
  <EmptyState
    v-if="!transcript.length"
    icon="book-open"
    :title="t('transcript.emptyTitle')"
    :description="t('transcript.emptyDesc')"
  />

  <div v-else>
    <div class="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div v-if="searchable" class="relative w-full sm:max-w-xs">
        <span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
          <IconBase name="search" :size="16" />
        </span>
        <input
          v-model="term"
          :placeholder="t('transcript.searchPlaceholder')"
          class="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pr-3 pl-9 text-sm text-body"
        />
      </div>
      <label class="flex shrink-0 items-center gap-2 text-xs text-muted">
        <SwitchToggle v-model="follow" size="sm" />
        {{ t('transcript.follow') }}
      </label>
    </div>

    <div
      ref="containerRef"
      class="no-scrollbar overflow-y-auto rounded-xl border border-themed p-2"
      :style="{ maxHeight: `${height}px` }"
    >
      <p v-if="rows.length === 0" class="px-3 py-8 text-center text-sm text-muted">
        {{ t('common.noResults') }}
      </p>
      <button
        v-for="line in rows"
        :key="line.id"
        :ref="(el) => setRowRef(line.id, el as HTMLButtonElement | null)"
        type="button"
        :class="`flex w-full gap-3 rounded-lg px-3 py-2 text-left transition ${
          current?.id === line.id ? 'bg-brand-50 dark:bg-brand-500/15' : 'hover:bg-gray-50 dark:hover:bg-gray-800'
        }`"
        @click="onSelect(line.startSec)"
      >
        <span
          :class="`shrink-0 font-mono text-xs tabular-nums ${
            current?.id === line.id ? 'text-brand-600 dark:text-brand-400' : 'text-muted'
          }`"
        >
          {{ formatClock(line.startSec) }}
        </span>
        <span class="min-w-0 flex-1">
          <span
            :class="`block text-xs font-semibold ${
              current?.id === line.id ? 'text-brand-600 dark:text-brand-400' : 'text-muted'
            }`"
          >
            {{ line.speaker }}
          </span>
          <span :class="`block text-sm ${current?.id === line.id ? 'text-heading' : 'text-body'}`">
            {{ line.text }}
          </span>
        </span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { lineAt } from '@/data/query'
import { formatClock } from '@/lib/format'
import type { TranscriptLine } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'

/**
 * Transcrição sincronizada: a linha correspondente ao segundo atual fica
 * destacada e o painel rola sozinho até ela (sem arrastar a página junto).
 */
const props = withDefaults(
  defineProps<{
    transcript: TranscriptLine[]
    positionSec: number
    /** Clicar numa linha salta a posição do player. */
    onSelect: (startSec: number) => void
    height?: number
    searchable?: boolean
  }>(),
  { height: 420, searchable: true }
)

const { t } = useI18n()

const containerRef = ref<HTMLDivElement | null>(null)
const rowRefs = new Map<number, HTMLButtonElement>()
const follow = ref(true)
const term = ref('')

const current = computed(() => lineAt(props.transcript, props.positionSec))

const rows = computed(() => {
  const q = term.value.trim().toLowerCase()
  if (!q) return props.transcript
  return props.transcript.filter(
    (l) => l.text.toLowerCase().includes(q) || l.speaker.toLowerCase().includes(q)
  )
})

function setRowRef(id: number, el: HTMLButtonElement | null) {
  if (el) rowRefs.set(id, el)
  else rowRefs.delete(id)
}

watch(
  [current, follow],
  async () => {
    if (!follow.value || !current.value) return
    await nextTick()
    const container = containerRef.value
    const row = rowRefs.get(current.value.id)
    if (!container || !row) return
    // Rolagem manual do contêiner — `scrollIntoView` arrastaria a página toda.
    const target = row.offsetTop - container.clientHeight / 2 + row.clientHeight / 2
    container.scrollTo({ top: Math.max(0, target), behavior: 'smooth' })
  },
  { immediate: true }
)
</script>
