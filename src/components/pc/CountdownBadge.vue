<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full bg-warning-50 px-2.5 py-1 text-xs font-medium text-warning-700 dark:bg-warning-500/15 dark:text-warning-500"
  >
    <IconBase name="calendar-clock" :size="13" />
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { countdownTo } from '@/data/query'
import IconBase from '@/components/ui/IconBase.vue'

/**
 * Contagem regressiva derivada de `scheduledAt` — atualiza a cada minuto e
 * limpa o temporizador ao desmontar.
 */
const props = defineProps<{ scheduledAt: string }>()

const { t } = useI18n()
const now = ref(new Date())
let timer: number | null = null

onMounted(() => {
  timer = window.setInterval(() => (now.value = new Date()), 60000)
})
onUnmounted(() => {
  if (timer !== null) window.clearInterval(timer)
})

const label = computed(() => {
  const c = countdownTo(props.scheduledAt, now.value)
  if (c.total <= 0) return t('episode.countdownNow')
  if (c.days > 0) return t('episode.countdownDays', { days: c.days, hours: c.hours })
  return t('episode.countdownHours', { hours: c.hours, minutes: c.minutes })
})
</script>
