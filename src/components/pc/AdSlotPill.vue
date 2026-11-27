<template>
  <Badge :color="SLOT_COLOR[adSlot]">{{ t(`adSlots.${adSlot}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { AdSlot } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

/** `slot` é atributo reservado no template do Vue, por isso a prop chama `adSlot`. */
defineProps<{ adSlot: AdSlot }>()

const { t } = useI18n()

const SLOT_COLOR: Record<AdSlot, Color> = {
  'pre-roll': 'brand',
  'mid-roll': 'warning',
  'pos-roll': 'gray',
}
</script>
