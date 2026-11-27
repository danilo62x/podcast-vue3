<template>
  <RouterLink
    v-if="compact"
    :to="`/convidado/${guest.slug}`"
    class="surface-card flex items-center gap-3 rounded-xl border p-3 transition hover:shadow-theme-sm"
  >
    <img :src="guest.avatar" alt="" class="h-11 w-11 shrink-0 rounded-full object-cover" />
    <span class="min-w-0">
      <span class="block truncate text-sm font-semibold text-heading">{{ guest.name }}</span>
      <span class="block truncate text-xs text-muted">{{ guest.role }}</span>
    </span>
  </RouterLink>

  <article v-else class="surface-card flex flex-col items-start rounded-2xl border p-5 shadow-theme-sm">
    <img :src="guest.avatar" :alt="guest.name" class="h-16 w-16 rounded-full object-cover" loading="lazy" />
    <h3 class="mt-4 text-base font-semibold text-heading">
      <RouterLink :to="`/convidado/${guest.slug}`" class="hover:text-brand-600">{{ guest.name }}</RouterLink>
    </h3>
    <p class="text-sm text-brand-600 dark:text-brand-400">{{ guest.role }}</p>
    <p class="mt-3 line-clamp-3 text-sm text-muted">{{ guest.bio }}</p>
    <p class="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-muted">
      <IconBase name="mic" :size="14" />
      {{ t('guest.episodeCount', { count: guest.episodeIds.length }) }}
    </p>
  </article>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Guest } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'

withDefaults(defineProps<{ guest: Guest; compact?: boolean }>(), { compact: false })

const { t } = useI18n()
</script>
