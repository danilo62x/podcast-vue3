<template>
  <div>
    <!-- ---- Hero com o último episódio ---- -->
    <section v-if="latest" class="relative overflow-hidden border-b border-themed">
      <div class="absolute inset-0 -z-10">
        <img :src="pcImage(latest.coverSeed, 1600, 900)" alt="" class="h-full w-full object-cover" />
        <div class="absolute inset-0 bg-gray-900/80 backdrop-blur-sm" />
      </div>

      <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div class="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div class="min-w-0">
            <p
              class="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur"
            >
              <IconBase name="mic" :size="13" />
              {{ t('home.hero.eyebrow') }} · {{ t('home.hero.badge', { count: published.length }) }}
            </p>
            <p class="mt-5 text-sm font-semibold text-brand-300">
              {{ t('episode.seasonEpisode', { season: latest.season, number: latest.number }) }}
            </p>
            <h1 class="mt-2 text-3xl font-bold text-white sm:text-title-md lg:text-title-lg">
              {{ latest.title }}
            </h1>
            <p class="mt-4 max-w-2xl text-base text-white/80">{{ latest.subtitle }}</p>

            <div class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/70">
              <span class="inline-flex items-center gap-1.5">
                <IconBase name="clock" :size="15" />
                {{ formatDurationLong(latest.durationSec) }}
              </span>
              <span class="inline-flex items-center gap-1.5">
                <IconBase name="calendar" :size="15" />
                {{ formatDate(latest.publishedAt, locale) }}
              </span>
              <span class="inline-flex items-center gap-1.5">
                <IconBase name="list" :size="15" />
                {{ t('home.hero.chapters', { count: latest.chapters.length }) }}
              </span>
            </div>

            <div class="mt-7 flex flex-wrap items-center gap-3">
              <PlayButton :episode="latest" with-label />
              <RouterLink
                :to="`/episodio/${latest.slug}`"
                class="inline-flex h-11 items-center gap-2 rounded-lg border border-white/30 px-5 text-sm font-medium text-white transition hover:bg-white/10"
              >
                <IconBase name="book-open" :size="16" />
                {{ t('home.hero.notes') }}
              </RouterLink>
            </div>
          </div>

          <div class="min-w-0 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
            <img
              :src="pcImage(latest.coverSeed, 640, 640)"
              :alt="latest.title"
              class="aspect-square w-full rounded-xl object-cover"
            />
            <div class="mt-4">
              <Waveform
                :seed="latest.slug"
                :duration-sec="latest.durationSec"
                :position-sec="heroPosition"
                :bars="64"
                :height="40"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ---- Temporadas ---- -->
    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <header class="max-w-2xl">
        <p class="text-xs font-semibold tracking-wider text-brand-600 uppercase dark:text-brand-400">
          {{ t('home.seasons.eyebrow') }}
        </p>
        <h2 class="mt-2 text-title-sm font-bold text-heading">{{ t('home.seasons.title') }}</h2>
        <p class="mt-2 text-sm text-muted">{{ t('home.seasons.subtitle') }}</p>
      </header>

      <div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="season in podcast.seasons"
          :key="season.number"
          class="surface-card rounded-2xl border p-6 shadow-theme-sm"
        >
          <span
            class="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15"
          >
            <IconBase name="layers" :size="20" />
          </span>
          <p class="mt-4 text-xs font-medium text-muted">
            {{ t('episode.season', { season: season.number }) }} · {{ season.year }}
          </p>
          <h3 class="mt-1 text-lg font-semibold text-heading">{{ season.title }}</h3>
          <p class="mt-2 text-sm text-muted">{{ season.description }}</p>
          <RouterLink
            :to="`/episodios?temporada=${season.number}`"
            class="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
          >
            {{ t('home.seasons.open') }} ·
            {{ t('home.seasons.episodes', { count: episodesOfSeason(published, season.number).length }) }}
            <IconBase name="arrow-right" :size="14" />
          </RouterLink>
        </article>
      </div>
    </section>

    <!-- ---- Episódios recentes ---- -->
    <section class="border-y border-themed bg-gray-50/60 py-14 dark:bg-gray-900/40">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div class="max-w-2xl">
            <p class="text-xs font-semibold tracking-wider text-brand-600 uppercase dark:text-brand-400">
              {{ t('home.recent.eyebrow') }}
            </p>
            <h2 class="mt-2 text-title-sm font-bold text-heading">{{ t('home.recent.title') }}</h2>
            <p class="mt-2 text-sm text-muted">{{ t('home.recent.subtitle') }}</p>
          </div>
          <RouterLink
            to="/episodios"
            class="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-white dark:hover:bg-gray-800"
          >
            {{ t('home.recent.all') }}
            <IconBase name="arrow-right" :size="15" />
          </RouterLink>
        </header>

        <div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <EpisodeCard v-for="episode in recent" :key="episode.id" :episode="episode" />
        </div>
      </div>
    </section>

    <!-- ---- Apresentadores ---- -->
    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <header class="max-w-2xl">
        <p class="text-xs font-semibold tracking-wider text-brand-600 uppercase dark:text-brand-400">
          {{ t('home.hosts.eyebrow') }}
        </p>
        <h2 class="mt-2 text-title-sm font-bold text-heading">{{ t('home.hosts.title') }}</h2>
        <p class="mt-2 text-sm text-muted">{{ t('home.hosts.subtitle') }}</p>
      </header>

      <div class="mt-8 grid gap-5 sm:grid-cols-2">
        <article v-for="host in HOSTS" :key="host.id" class="surface-card flex gap-4 rounded-2xl border p-5">
          <img :src="host.avatar" :alt="host.name" class="h-16 w-16 shrink-0 rounded-full object-cover" />
          <div class="min-w-0">
            <h3 class="text-base font-semibold text-heading">{{ host.name }}</h3>
            <p class="text-sm text-brand-600 dark:text-brand-400">{{ host.role }}</p>
            <p class="mt-2 text-sm text-muted">{{ host.bio }}</p>
          </div>
        </article>
      </div>
    </section>

    <!-- ---- Onde ouvir ---- -->
    <section class="border-t border-themed py-14">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header class="max-w-2xl">
          <p class="text-xs font-semibold tracking-wider text-brand-600 uppercase dark:text-brand-400">
            {{ t('home.platforms.eyebrow') }}
          </p>
          <h2 class="mt-2 text-title-sm font-bold text-heading">{{ t('home.platforms.title') }}</h2>
          <p class="mt-2 text-sm text-muted">{{ t('home.platforms.subtitle') }}</p>
        </header>

        <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <a
            v-for="d in podcast.distributions"
            :key="d.platform"
            :href="d.url"
            target="_blank"
            rel="noreferrer noopener"
            class="surface-card flex items-center gap-3 rounded-xl border p-4 transition hover:shadow-theme-sm"
          >
            <span
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-body dark:bg-gray-800"
            >
              <IconBase :name="PLATFORM_ICON[d.platform]" :size="20" />
            </span>
            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm font-semibold text-heading">{{ d.platform }}</span>
              <span class="block truncate text-xs text-muted">
                {{ t('home.platforms.followers', { count: d.followers }) }}
              </span>
            </span>
            <IconBase name="external-link" :size="16" class-name="shrink-0 text-muted" />
          </a>
        </div>
      </div>
    </section>

    <!-- ---- Boletim ---- -->
    <section class="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div class="rounded-2xl bg-brand-500 px-6 py-10 text-white sm:px-10">
        <div class="grid items-center gap-8 lg:grid-cols-2">
          <div class="min-w-0">
            <h2 class="text-title-sm font-bold">{{ t('home.newsletter.title') }}</h2>
            <p class="mt-2 text-sm text-white/85">{{ t('home.newsletter.subtitle') }}</p>
            <p class="mt-4 text-xs text-white/70">
              {{ formatNumber(subscribers, locale) }}
              {{ t('dashboard.kpi.subscribers').toLowerCase() }} · {{ t('home.newsletter.hint') }}
            </p>
          </div>
          <form class="flex flex-col gap-3 sm:flex-row" @submit.prevent="subscribe">
            <input
              v-model="email"
              type="email"
              required
              :placeholder="t('home.newsletter.placeholder')"
              class="h-12 min-w-0 flex-1 rounded-lg border border-white/25 bg-white/10 px-4 text-sm text-white placeholder:text-white/60 focus:outline-none"
            />
            <button
              type="submit"
              class="h-12 shrink-0 rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-white/90"
            >
              {{ t('home.newsletter.cta') }}
            </button>
          </form>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { usePlayerStore } from '@/stores/player'
import { useUiStore } from '@/stores/ui'
import { episodesOfSeason, latestEpisode, publishedEpisodes } from '@/data/query'
import { HOSTS, pcImage } from '@/data/mock'
import { formatDate, formatDurationLong, formatNumber } from '@/lib/format'
import { PLATFORM_ICON } from '@/lib/platform'
import IconBase from '@/components/ui/IconBase.vue'
import EpisodeCard from '@/components/pc/EpisodeCard.vue'
import PlayButton from '@/components/pc/PlayButton.vue'
import Waveform from '@/components/pc/Waveform.vue'

const { t, locale } = useI18n()
usePageTitle()

const podcast = usePodcastStore()
const player = usePlayerStore()
const ui = useUiStore()

const email = ref('')

const published = computed(() => publishedEpisodes(podcast.episodes))
const latest = computed(() => latestEpisode(podcast.episodes))
const recent = computed(() => published.value.slice(0, 6))

const heroPosition = computed(() =>
  latest.value && player.episodeId === latest.value.id ? player.positionSec : 0
)
const subscribers = computed(() =>
  podcast.monthlySubscribers.length ? podcast.monthlySubscribers[podcast.monthlySubscribers.length - 1].value : 0
)

function subscribe() {
  if (!email.value.trim()) return
  ui.notifySuccess(t('home.newsletter.success'))
  email.value = ''
}
</script>
