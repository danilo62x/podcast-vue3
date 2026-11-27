<template>
  <ul class="flex flex-col gap-4">
    <li v-for="row in rows" :key="row.platform">
      <div class="flex items-center justify-between gap-3 text-sm">
        <span class="inline-flex min-w-0 items-center gap-2 text-body">
          <IconBase :name="PLATFORM_ICON[row.platform]" :size="16" class-name="text-muted" />
          <span class="truncate font-medium">{{ row.platform }}</span>
        </span>
        <span class="shrink-0 text-xs text-muted">
          {{ formatNumber(row.downloads, locale) }} · {{ formatPercent(row.share, locale) }}
        </span>
      </div>
      <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
        <div
          :class="`h-full rounded-full ${PLATFORM_COLOR[row.platform]}`"
          :style="{ width: `${(row.downloads / max) * 100}%` }"
        />
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { downloadsByPlatform } from '@/data/query'
import { formatNumber, formatPercent } from '@/lib/format'
import { PLATFORM_COLOR, PLATFORM_ICON } from '@/lib/platform'
import type { PlatformStat } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'

/** Downloads por plataforma como barras horizontais. */
const props = defineProps<{ stats: PlatformStat[] }>()

const { locale } = useI18n()

const rows = computed(() => downloadsByPlatform(props.stats))
const max = computed(() => Math.max(1, ...rows.value.map((r) => r.downloads)))
</script>
