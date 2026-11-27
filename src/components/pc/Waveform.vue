<template>
  <div :class="`relative w-full ${className}`">
    <div
      ref="trackRef"
      :role="onSeek ? 'slider' : undefined"
      :aria-valuemin="onSeek ? 0 : undefined"
      :aria-valuemax="onSeek ? durationSec : undefined"
      :aria-valuenow="onSeek ? Math.round(positionSec) : undefined"
      :tabindex="onSeek ? 0 : undefined"
      :class="`flex w-full items-end gap-[1px] ${onSeek ? 'cursor-pointer' : ''}`"
      :style="{ height: `${height}px` }"
      @click="handleTrackClick"
      @keydown="handleKeydown"
    >
      <span
        v-for="(v, i) in values"
        :key="i"
        :class="`min-w-0 flex-1 rounded-t-[1px] transition-colors ${
          i / values.length <= progress ? 'bg-brand-500' : 'bg-gray-300 dark:bg-gray-700'
        }`"
        :style="{ height: `${Math.round(v * 100)}%` }"
      />
    </div>

    <div v-if="markers && durationSec > 0" class="pointer-events-none absolute inset-0">
      <button
        v-for="m in markers"
        :key="m.id"
        type="button"
        :title="m.title"
        :aria-label="m.title"
        :class="`absolute top-0 bottom-0 w-3 -translate-x-1/2 ${
          onMarkerMove ? 'pointer-events-auto cursor-ew-resize' : ''
        }`"
        :style="{ left: `${markerLeft(m.startSec)}%`, touchAction: 'none' }"
        @pointerdown="handleMarkerDown($event, m.id)"
        @pointermove="handleMarkerMove($event, m.id)"
        @pointerup="endDrag"
        @pointercancel="endDrag"
      >
        <span
          :class="`absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 ${
            dragId === m.id ? 'bg-warning-500' : 'bg-gray-900/70 dark:bg-white/70'
          }`"
        />
        <span
          :class="`absolute -top-1 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-white shadow-theme-xs dark:border-gray-dark ${
            dragId === m.id ? 'bg-warning-500' : 'bg-brand-600'
          }`"
        />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { waveformBars } from '@/data/query'

export interface WaveMarker {
  id: number
  startSec: number
  title: string
}

const props = withDefaults(
  defineProps<{
    /** Seed determinístico — a mesma faixa desenha sempre a mesma forma. */
    seed: string
    durationSec: number
    positionSec: number
    bars?: number
    height?: number
    /** Clique/arraste na onda para mudar a posição. */
    onSeek?: (sec: number) => void
    /** Marcadores de capítulo desenhados por cima. */
    markers?: WaveMarker[]
    /** Quando informado, os marcadores viram alças arrastáveis. */
    onMarkerMove?: (id: number, sec: number) => void
    className?: string
  }>(),
  { bars: 96, height: 56, className: '' }
)

const trackRef = ref<HTMLDivElement | null>(null)
const dragging = ref<number | null>(null)
const dragId = ref<number | null>(null)

const values = computed(() => waveformBars(props.seed, props.bars))
const progress = computed(() =>
  props.durationSec > 0 ? Math.min(1, Math.max(0, props.positionSec / props.durationSec)) : 0
)

function markerLeft(startSec: number) {
  return Math.min(100, Math.max(0, (startSec / props.durationSec) * 100))
}

function secFromClientX(clientX: number) {
  const rect = trackRef.value?.getBoundingClientRect()
  if (!rect || rect.width === 0) return 0
  const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
  return Math.round(ratio * props.durationSec)
}

function handleTrackClick(e: MouseEvent) {
  if (!props.onSeek || dragging.value !== null) return
  props.onSeek(secFromClientX(e.clientX))
}

function handleKeydown(e: KeyboardEvent) {
  if (!props.onSeek) return
  if (e.key === 'ArrowRight') props.onSeek(Math.min(props.durationSec, props.positionSec + 15))
  if (e.key === 'ArrowLeft') props.onSeek(Math.max(0, props.positionSec - 15))
}

function handleMarkerDown(e: PointerEvent, id: number) {
  if (!props.onMarkerMove) return
  e.stopPropagation()
  e.preventDefault()
  ;(e.currentTarget as HTMLButtonElement).setPointerCapture(e.pointerId)
  dragging.value = id
  dragId.value = id
}

function handleMarkerMove(e: PointerEvent, id: number) {
  if (!props.onMarkerMove || dragging.value !== id) return
  props.onMarkerMove(id, secFromClientX(e.clientX))
}

function endDrag(e: PointerEvent) {
  if (dragging.value === null) return
  try {
    ;(e.currentTarget as HTMLButtonElement).releasePointerCapture(e.pointerId)
  } catch {
    /* o ponteiro já foi liberado */
  }
  dragging.value = null
  dragId.value = null
}
</script>
