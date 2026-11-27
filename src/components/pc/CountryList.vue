<template>
  <ul class="flex flex-col gap-1">
    <li v-for="row in rows" :key="row.country" class="relative overflow-hidden rounded-lg">
      <span
        aria-hidden="true"
        class="absolute inset-y-0 left-0 bg-brand-50 dark:bg-brand-500/10"
        :style="{ width: `${(row.downloads / max) * 100}%` }"
      />
      <div class="relative flex items-center justify-between gap-3 px-3 py-2 text-sm">
        <span class="min-w-0 truncate font-medium text-body">{{ row.country }}</span>
        <span class="shrink-0 text-xs text-muted tabular-nums">
          {{ formatNumber(row.downloads, locale) }} · {{ formatPercent(row.share, locale) }}
        </span>
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { downloadsByCountry } from '@/data/query'
import { formatNumber, formatPercent } from '@/lib/format'
import type { CountryStat } from '@/data/types'

/** Downloads por país, com a barra proporcional atrás do nome. */
const props = defineProps<{ stats: CountryStat[]; limit?: number }>()

const { locale } = useI18n()

const rows = computed(() => downloadsByCountry(props.stats).slice(0, props.limit ?? props.stats.length))
const max = computed(() => Math.max(1, ...rows.value.map((r) => r.downloads)))
</script>
