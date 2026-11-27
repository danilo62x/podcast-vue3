<template>
  <p v-if="!geometry" class="py-10 text-center text-sm text-muted">{{ t('audience.noRetention') }}</p>

  <div v-else>
    <div class="relative w-full" :style="{ height: `${height}px` }">
      <svg :viewBox="`0 0 ${W} ${H}`" preserveAspectRatio="none" class="h-full w-full">
        <defs>
          <linearGradient id="pc-retention" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#465fff" stop-opacity="0.35" />
            <stop offset="100%" stop-color="#465fff" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        <line
          v-for="g in [0.25, 0.5, 0.75]"
          :key="g"
          x1="0"
          :x2="W"
          :y1="H - g * H"
          :y2="H - g * H"
          stroke="currentColor"
          stroke-width="0.2"
          class="text-gray-300 dark:text-gray-700"
          stroke-dasharray="1 1"
        />
        <polygon :points="geometry.area" fill="url(#pc-retention)" />
        <polyline
          :points="geometry.line"
          fill="none"
          stroke="#465fff"
          stroke-width="0.7"
          vector-effect="non-scaling-stroke"
          stroke-linejoin="round"
        />
        <template v-if="dropPoint">
          <line
            :x1="dropPoint.x"
            :x2="dropPoint.x"
            y1="0"
            :y2="H"
            stroke="#f04438"
            stroke-width="0.4"
            stroke-dasharray="1.5 1.5"
            vector-effect="non-scaling-stroke"
          />
          <circle :cx="dropPoint.x" :cy="dropPoint.y" r="0.9" fill="#f04438" />
        </template>
      </svg>

      <div
        v-if="dropPoint && drop"
        class="pointer-events-none absolute top-2"
        :style="{
          left: `${dropPoint.x}%`,
          transform: labelOnLeft ? 'translateX(calc(-100% - 6px))' : 'translateX(6px)',
        }"
      >
        <span
          class="inline-block max-w-[11rem] rounded-lg bg-error-50 px-2.5 py-1.5 text-[11px] leading-tight font-medium text-error-600 shadow-theme-xs dark:bg-error-500/20 dark:text-error-400"
        >
          {{
            t('audience.dropAt', {
              time: formatClock(drop.atSec),
              delta: formatPercent(drop.delta, locale),
            })
          }}
        </span>
      </div>
    </div>

    <div class="mt-2 flex items-center justify-between text-xs text-muted">
      <span>{{ formatClock(0) }}</span>
      <span>{{ formatClock(Math.round(durationSec / 2)) }}</span>
      <span>{{ formatClock(durationSec) }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { biggestRetentionDrop } from '@/data/query'
import { formatClock, formatPercent } from '@/lib/format'

/**
 * Curva de retenção dentro do episódio como gráfico de área, com o ponto de
 * maior queda anotado — é ali que as pessoas param de ouvir.
 */
const props = withDefaults(
  defineProps<{
    /** 20 pontos, 0..1, decrescentes. */
    retention: number[]
    durationSec: number
    height?: number
  }>(),
  { height: 200 }
)

const { t, locale } = useI18n()

const W = 100
const H = 40

const geometry = computed(() => {
  if (props.retention.length < 2) return null
  const step = W / (props.retention.length - 1)
  const points = props.retention.map((v, i) => ({ x: i * step, y: H - v * H }))
  const line = points.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')
  const area = `0,${H} ${line} ${W},${H}`
  return { points, line, area }
})

const drop = computed(() => biggestRetentionDrop(props.retention, props.durationSec))

const dropPoint = computed(() =>
  geometry.value && drop.value ? geometry.value.points[drop.value.index] : null
)

const labelOnLeft = computed(() => (dropPoint.value ? dropPoint.value.x > W * 0.6 : false))
</script>
