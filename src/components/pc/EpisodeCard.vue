<template>
  <!-- linha compacta em lista -->
  <div v-if="layout === 'row'" class="surface-card flex items-center gap-4 rounded-xl border p-4">
    <img
      :src="pcImage(episode.coverSeed, 160, 160)"
      alt=""
      class="hidden h-16 w-16 shrink-0 rounded-lg object-cover sm:block"
    />
    <div class="min-w-0 flex-1">
      <p class="text-xs font-medium text-brand-600 dark:text-brand-400">
        {{ t('episode.seasonEpisode', { season: episode.season, number: episode.number }) }}
      </p>
      <RouterLink
        :to="`/episodio/${episode.slug}`"
        class="mt-0.5 block truncate text-sm font-semibold text-heading hover:text-brand-600"
      >
        {{ episode.title }}
      </RouterLink>
      <div class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
        <span class="inline-flex items-center gap-1">
          <IconBase name="clock" :size="13" />
          {{ formatDurationLong(episode.durationSec) }}
        </span>
        <span class="inline-flex items-center gap-1">
          <IconBase name="calendar" :size="13" />
          {{ formatDate(episode.publishedAt, lang) }}
        </span>
        <span v-if="episode.status === 'publicado'" class="inline-flex items-center gap-1">
          <IconBase name="headphones" :size="13" />
          {{ formatNumber(episode.downloads, lang) }}
        </span>
      </div>
    </div>
    <div class="flex shrink-0 items-center gap-2">
      <EpisodeStatusPill v-if="showStatus" :status="episode.status" />
      <PlayButton v-if="episode.status === 'publicado'" :episode="episode" size="sm" variant="ghost" />
    </div>
  </div>

  <!-- cartão com capa -->
  <article
    v-else
    class="surface-card flex flex-col overflow-hidden rounded-2xl border shadow-theme-sm transition hover:shadow-theme-md"
  >
    <div class="relative">
      <RouterLink :to="`/episodio/${episode.slug}`">
        <img
          :src="pcImage(episode.coverSeed, 640, 400)"
          :alt="episode.title"
          class="h-44 w-full object-cover"
          loading="lazy"
        />
      </RouterLink>
      <div v-if="episode.status === 'publicado'" class="absolute right-3 bottom-3">
        <PlayButton :episode="episode" size="md" />
      </div>
      <div class="absolute top-3 left-3 flex flex-wrap gap-2">
        <span class="rounded-full bg-gray-900/70 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
          {{ t('episode.seasonEpisode', { season: episode.season, number: episode.number }) }}
        </span>
        <ExplicitPill v-if="episode.explicit" />
      </div>
    </div>

    <div class="flex flex-1 flex-col p-5">
      <div v-if="showStatus" class="mb-2 flex flex-wrap items-center gap-2">
        <EpisodeStatusPill :status="episode.status" />
        <CountdownBadge
          v-if="episode.status === 'agendado' && episode.scheduledAt"
          :scheduled-at="episode.scheduledAt"
        />
      </div>
      <h3 class="text-base font-semibold text-heading">
        <RouterLink :to="`/episodio/${episode.slug}`" class="hover:text-brand-600">
          {{ episode.title }}
        </RouterLink>
      </h3>
      <p class="mt-2 line-clamp-2 text-sm text-muted">{{ episode.subtitle }}</p>
      <div class="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
        <span class="inline-flex items-center gap-1">
          <IconBase name="clock" :size="13" />
          {{ formatDurationLong(episode.durationSec) }}
        </span>
        <span class="inline-flex items-center gap-1">
          <IconBase name="calendar" :size="13" />
          {{ formatDate(episode.publishedAt, lang) }}
        </span>
        <span v-if="episode.status === 'publicado'" class="inline-flex items-center gap-1">
          <IconBase name="headphones" :size="13" />
          {{ formatNumber(episode.downloads, lang) }}
        </span>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { pcImage } from '@/data/mock'
import { formatDate, formatDurationLong, formatNumber } from '@/lib/format'
import type { Episode } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'
import PlayButton from './PlayButton.vue'
import EpisodeStatusPill from './EpisodeStatusPill.vue'
import ExplicitPill from './ExplicitPill.vue'
import CountdownBadge from './CountdownBadge.vue'

withDefaults(
  defineProps<{
    episode: Episode
    /** `grid` para cartão com capa; `row` para linha compacta em lista. */
    layout?: 'grid' | 'row'
    showStatus?: boolean
  }>(),
  { layout: 'grid', showStatus: false }
)

const { t, locale } = useI18n()
const lang = computed(() => locale.value)
</script>
