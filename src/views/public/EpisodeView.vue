<template>
  <div v-if="!episode || episode.status !== 'publicado'" class="mx-auto max-w-3xl px-4 py-20 sm:px-6">
    <EmptyState icon="mic" :title="t('episode.notFoundTitle')" :description="t('episode.notFoundDesc')">
      <template #action>
        <RouterLink
          to="/episodios"
          class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="arrow-right" :size="16" />
          {{ t('episode.backToList') }}
        </RouterLink>
      </template>
    </EmptyState>
  </div>

  <div v-else>
    <!-- ---- Cabeçalho ---- -->
    <section class="border-b border-themed">
      <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div class="grid gap-8 lg:grid-cols-[220px_1fr]">
          <img
            :src="pcImage(episode.coverSeed, 480, 480)"
            :alt="episode.title"
            class="aspect-square w-full max-w-[220px] rounded-2xl object-cover shadow-theme-md"
          />

          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span
                class="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
              >
                {{ t('episode.seasonEpisode', { season: episode.season, number: episode.number }) }}
              </span>
              <ExplicitPill v-if="episode.explicit" />
            </div>

            <h1 class="mt-3 text-2xl font-bold text-heading sm:text-title-sm">{{ episode.title }}</h1>
            <p class="mt-2 max-w-2xl text-sm text-muted">{{ episode.subtitle }}</p>

            <div class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
              <span class="inline-flex items-center gap-1.5">
                <IconBase name="clock" :size="14" />
                {{ formatDurationLong(episode.durationSec) }}
              </span>
              <span class="inline-flex items-center gap-1.5">
                <IconBase name="calendar" :size="14" />
                {{ t('episode.publishedOn', { date: formatDate(episode.publishedAt, locale) }) }}
              </span>
              <span class="inline-flex items-center gap-1.5">
                <IconBase name="headphones" :size="14" />
                {{ formatNumber(episode.downloads, locale) }} {{ t('episode.downloads').toLowerCase() }}
              </span>
            </div>

            <!-- Player do episódio — espelha a barra fixa do rodapé. -->
            <div class="surface-card mt-6 rounded-2xl border p-4">
              <div class="flex flex-wrap items-center gap-3">
                <PlayButton :episode="episode" with-label />
                <button
                  type="button"
                  class="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                  @click="isCurrent ? player.skip(-15) : jumpTo(0)"
                >
                  <IconBase name="skip-back" :size="16" />
                  15s
                </button>
                <button
                  type="button"
                  class="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                  @click="isCurrent ? player.skip(15) : jumpTo(15)"
                >
                  <IconBase name="skip-forward" :size="16" />
                  15s
                </button>
                <button
                  type="button"
                  class="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                  @click="player.cycleSpeed()"
                >
                  <IconBase name="gauge" :size="16" />
                  {{ player.speed }}x
                </button>
                <span class="ml-auto font-mono text-xs text-muted tabular-nums">
                  {{ formatClock(position) }} / {{ formatClock(episode.durationSec) }}
                </span>
              </div>

              <div class="mt-4">
                <Waveform
                  :seed="episode.slug"
                  :duration-sec="episode.durationSec"
                  :position-sec="position"
                  :bars="120"
                  :height="56"
                  :on-seek="jumpTo"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ---- Conteúdo ---- -->
    <section class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div class="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div class="min-w-0 space-y-10">
          <div>
            <h2 class="text-lg font-semibold text-heading">{{ t('episode.about') }}</h2>
            <div class="mt-4">
              <BlockView :blocks="episode.blocks" />
            </div>
            <div v-if="episode.tags.length > 0" class="mt-6 flex flex-wrap items-center gap-2">
              <span class="text-xs font-medium text-muted">{{ t('episode.tags') }}:</span>
              <span
                v-for="tag in episode.tags"
                :key="tag"
                class="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-body dark:bg-gray-800"
              >
                {{ tag }}
              </span>
            </div>
          </div>

          <div>
            <h2 class="text-lg font-semibold text-heading">{{ t('episode.transcript') }}</h2>
            <p class="mt-1 mb-4 text-sm text-muted">{{ t('episode.transcriptHint') }}</p>
            <TranscriptView :transcript="episode.transcript" :position-sec="position" :on-select="jumpTo" />
          </div>

          <div v-if="related.length > 0">
            <h2 class="text-lg font-semibold text-heading">{{ t('episode.related') }}</h2>
            <div class="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <EpisodeCard v-for="r in related" :key="r.id" :episode="r" />
            </div>
          </div>
        </div>

        <!-- ---- Coluna lateral ---- -->
        <aside class="min-w-0 space-y-6">
          <div class="surface-card rounded-2xl border p-5">
            <h3 class="text-sm font-semibold text-heading">{{ t('episode.chapters') }}</h3>
            <p class="mt-1 mb-3 text-xs text-muted">{{ t('episode.chaptersHint') }}</p>
            <ChapterList
              :chapters="episode.chapters"
              :duration-sec="episode.durationSec"
              :position-sec="position"
              :on-select="jumpTo"
            />
          </div>

          <div v-if="episodeGuests.length > 0" class="surface-card rounded-2xl border p-5">
            <h3 class="mb-3 text-sm font-semibold text-heading">{{ t('episode.guests') }}</h3>
            <div class="space-y-2">
              <GuestCard v-for="guest in episodeGuests" :key="guest.id" :guest="guest" compact />
            </div>
          </div>

          <div class="surface-card rounded-2xl border p-5">
            <h3 class="mb-3 text-sm font-semibold text-heading">{{ t('audience.title') }}</h3>
            <dl class="space-y-3 text-sm">
              <div class="flex items-center justify-between gap-3">
                <dt class="text-muted">{{ t('episode.downloads') }}</dt>
                <dd class="font-semibold text-heading">{{ formatNumber(episode.downloads, locale) }}</dd>
              </div>
              <div class="flex items-center justify-between gap-3">
                <dt class="text-muted">{{ t('episode.listeners') }}</dt>
                <dd class="font-semibold text-heading">{{ formatNumber(episode.uniqueListeners, locale) }}</dd>
              </div>
              <div class="flex items-center justify-between gap-3">
                <dt class="text-muted">{{ t('episode.completion') }}</dt>
                <dd class="font-semibold text-heading">{{ formatPercent(episode.completionRate, locale) }}</dd>
              </div>
              <div class="flex items-center justify-between gap-3">
                <dt class="text-muted">{{ t('episode.duration') }}</dt>
                <dd class="font-semibold text-heading">{{ formatDurationLong(episode.durationSec) }}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { usePlayerStore } from '@/stores/player'
import { episodeBySlug, guestsOf, relatedEpisodes } from '@/data/query'
import { pcImage } from '@/data/mock'
import { formatClock, formatDate, formatDurationLong, formatNumber, formatPercent } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Waveform from '@/components/pc/Waveform.vue'
import ChapterList from '@/components/pc/ChapterList.vue'
import TranscriptView from '@/components/pc/TranscriptView.vue'
import BlockView from '@/components/pc/BlockView.vue'
import EpisodeCard from '@/components/pc/EpisodeCard.vue'
import GuestCard from '@/components/pc/GuestCard.vue'
import PlayButton from '@/components/pc/PlayButton.vue'
import ExplicitPill from '@/components/pc/ExplicitPill.vue'

const { t, locale } = useI18n()
const route = useRoute()
const podcast = usePodcastStore()
const player = usePlayerStore()

const slug = computed(() => (route.params.slug as string) ?? '')
const episode = computed(() => episodeBySlug(podcast.episodes, slug.value))

usePageTitle(() => episode.value?.title ?? '')

const related = computed(() => (episode.value ? relatedEpisodes(podcast.episodes, episode.value, 3) : []))
const episodeGuests = computed(() => (episode.value ? guestsOf(podcast.guests, episode.value) : []))

const isCurrent = computed(() => episode.value !== undefined && player.episodeId === episode.value.id)
const position = computed(() => (isCurrent.value ? player.positionSec : 0))

/** Salta a posição — carrega o episódio na barra global se ele ainda não estiver lá. */
function jumpTo(sec: number) {
  const e = episode.value
  if (!e) return
  if (!isCurrent.value) player.load(e.id, e.durationSec, true)
  player.seek(sec)
}
</script>
