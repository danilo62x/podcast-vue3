<template>
  <Badge :color="FEED_COLOR[state]" dot>{{ t(`feedStates.${state}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { FeedState } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

defineProps<{ state: FeedState }>()

const { t } = useI18n()

const FEED_COLOR: Record<FeedState, Color> = {
  ativo: 'success',
  pendente: 'warning',
  erro: 'error',
}
</script>
