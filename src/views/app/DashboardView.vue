<template>
  <div>
    <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.subtitle')" />

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        :title="t('dashboard.kpi.monthDownloads')"
        :value="formatCompact(monthValue, locale)"
        :hint="t('dashboard.kpi.monthDownloadsHint')"
        icon="download"
        accent="brand"
        :trend="monthDelta >= 0 ? 'up' : 'down'"
        :trend-value="formatPercent(Math.abs(monthDelta), locale)"
      />
      <KpiCard
        :title="t('dashboard.kpi.listeners')"
        :value="formatCompact(totalUniqueListeners(published), locale)"
        :hint="t('dashboard.kpi.listenersHint')"
        icon="headphones"
        accent="info"
      />
      <KpiCard
        :title="t('dashboard.kpi.completion')"
        :value="formatPercent(averageCompletion(published), locale)"
        :hint="t('dashboard.kpi.completionHint')"
        icon="activity"
        accent="success"
      />
      <KpiCard
        :title="t('dashboard.kpi.subscribers')"
        :value="formatNumber(subscribers, locale)"
        :hint="t('dashboard.kpi.subscribersHint')"
        icon="mail"
        accent="warning"
      />
    </div>

    <div class="mt-6 grid gap-6 xl:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-heading">{{ t('dashboard.charts.daily') }}</h2>
          <p class="text-xs text-muted">{{ t('dashboard.charts.dailyHint', { count: DAYS }) }}</p>
        </div>
        <div class="mt-4">
          <ApexChart type="area" :height="280" :series="dailySeries" :options="dailyOptions" />
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-heading">{{ t('dashboard.charts.monthly') }}</h2>
          <p class="text-xs text-muted">{{ t('dashboard.charts.monthlyHint') }}</p>
        </div>
        <div class="mt-4">
          <ApexChart type="bar" :height="280" :series="monthlySeries" :options="monthlyOptions" />
        </div>
      </div>
    </div>

    <div class="mt-6 grid gap-6 xl:grid-cols-2">
      <div class="surface-card rounded-2xl border p-5">
        <h2 class="text-base font-semibold text-heading">{{ t('dashboard.topEpisodes') }}</h2>
        <ul class="mt-4 space-y-4">
          <li v-for="episode in top" :key="episode.id">
            <div class="flex items-center justify-between gap-3 text-sm">
              <RouterLink
                :to="`/app/episodios/${episode.id}`"
                class="min-w-0 truncate font-medium text-body hover:text-brand-600"
              >
                {{ episode.number }}. {{ episode.title }}
              </RouterLink>
              <span class="shrink-0 text-xs text-muted tabular-nums">
                {{ formatNumber(episode.downloads, locale) }}
              </span>
            </div>
            <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
              <div
                class="h-full rounded-full bg-brand-500"
                :style="{ width: `${(episode.downloads / maxTop) * 100}%` }"
              />
            </div>
          </li>
        </ul>
      </div>

      <div class="surface-card rounded-2xl border p-5">
        <h2 class="text-base font-semibold text-heading">{{ t('dashboard.upcoming') }}</h2>
        <EmptyState v-if="upcoming.length === 0" icon="calendar-clock" :title="t('dashboard.noUpcoming')">
          <template #action>
            <RouterLink
              to="/app/episodios"
              class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              {{ t('dashboard.scheduleOne') }}
            </RouterLink>
          </template>
        </EmptyState>
        <ul v-else class="mt-4 space-y-3">
          <li
            v-for="episode in upcoming"
            :key="episode.id"
            class="flex flex-col gap-3 rounded-xl border border-themed p-4 sm:flex-row sm:items-center"
          >
            <div class="min-w-0 flex-1">
              <p class="text-xs font-medium text-brand-600 dark:text-brand-400">
                {{ t('episode.seasonEpisode', { season: episode.season, number: episode.number }) }}
              </p>
              <p class="mt-0.5 truncate text-sm font-semibold text-heading">{{ episode.title }}</p>
              <p class="mt-1 text-xs text-muted">
                {{ episode.scheduledAt ? formatDateTime(episode.scheduledAt, locale) : '—' }}
              </p>
            </div>
            <div class="flex shrink-0 items-center gap-2">
              <CountdownBadge v-if="episode.scheduledAt" :scheduled-at="episode.scheduledAt" />
              <RouterLink
                :to="`/app/episodios/${episode.id}`"
                :title="t('dashboard.openEpisode')"
                class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600"
              >
                <IconBase name="edit" :size="15" />
              </RouterLink>
            </div>
          </li>
        </ul>
      </div>
    </div>

    <div class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <EpisodeCard v-for="episode in published.slice(0, 3)" :key="episode.id" :episode="episode" show-status />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import {
  averageCompletion,
  downloadsByDay,
  publishedEpisodes,
  scheduledEpisodes,
  topEpisodes,
  totalUniqueListeners,
} from '@/data/query'
import { formatCompact, formatDateTime, formatNumber, formatPercent } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/pc/KpiCard.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import EpisodeCard from '@/components/pc/EpisodeCard.vue'
import CountdownBadge from '@/components/pc/CountdownBadge.vue'

const DAYS = 30

const { t, locale } = useI18n()
usePageTitle(() => t('dashboard.title'))

const podcast = usePodcastStore()

const published = computed(() => publishedEpisodes(podcast.episodes))
const daily = computed(() => downloadsByDay(published.value, DAYS))
const top = computed(() => topEpisodes(podcast.episodes, 5))
const upcoming = computed(() => scheduledEpisodes(podcast.episodes))

const monthValue = computed(() =>
  podcast.monthlyDownloads.length ? podcast.monthlyDownloads[podcast.monthlyDownloads.length - 1].value : 0
)
const previousValue = computed(() =>
  podcast.monthlyDownloads.length > 1 ? podcast.monthlyDownloads[podcast.monthlyDownloads.length - 2].value : 0
)
const monthDelta = computed(() =>
  previousValue.value ? (monthValue.value - previousValue.value) / previousValue.value : 0
)
const subscribers = computed(() =>
  podcast.monthlySubscribers.length ? podcast.monthlySubscribers[podcast.monthlySubscribers.length - 1].value : 0
)

const maxTop = computed(() => Math.max(1, ...top.value.map((e) => e.downloads)))

const dailySeries = computed(() => [
  { name: t('dashboard.charts.dailySeries'), data: daily.value.map((p) => p.value) },
])
const dailyOptions = computed<ApexOptions>(() => ({
  xaxis: { categories: daily.value.map((p) => p.label), tickAmount: 8 },
  fill: { type: 'gradient', gradient: { shadeIntensity: 0.4, opacityFrom: 0.4, opacityTo: 0.05 } },
}))

const monthlySeries = computed(() => [
  { name: t('dashboard.charts.dailySeries'), data: podcast.monthlyDownloads.map((p) => p.value) },
])
const monthlyOptions = computed<ApexOptions>(() => ({
  xaxis: { categories: podcast.monthlyDownloads.map((p) => p.label) },
  plotOptions: { bar: { borderRadius: 4, columnWidth: '55%' } },
}))
</script>
