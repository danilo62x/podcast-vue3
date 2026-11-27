<template>
  <Badge :color="STATUS_COLOR[status]" dot>{{ t(`episodeStatuses.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { EpisodeStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

defineProps<{ status: EpisodeStatus }>()

const { t } = useI18n()

const STATUS_COLOR: Record<EpisodeStatus, Color> = {
  rascunho: 'gray',
  agendado: 'warning',
  publicado: 'success',
}
</script>
