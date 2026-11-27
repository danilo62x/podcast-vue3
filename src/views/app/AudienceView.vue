<template>
  <div v-if="published.length === 0">
    <PageHeader :title="t('audience.title')" :subtitle="t('audience.subtitle')" />
    <div class="surface-card rounded-2xl border">
      <EmptyState icon="chart" :title="t('audience.emptyTitle')" :description="t('audience.emptyDesc')" />
    </div>
  </div>

  <div v-else>
    <PageHeader :title="t('audience.title')" :subtitle="t('audience.subtitle')" />

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        :title="t('audience.kpi.downloads')"
        :value="formatCompact(totalDownloads(published), locale)"
        icon="download"
        accent="brand"
      />
      <KpiCard
        :title="t('audience.kpi.listeners')"
        :value="formatCompact(totalUniqueListeners(published), locale)"
        icon="headphones"
        accent="info"
      />
      <KpiCard
        :title="t('audience.kpi.completion')"
        :value="formatPercent(averageCompletion(published), locale)"
        icon="activity"
        accent="success"
      />
      <KpiCard
        :title="t('audience.kpi.episodes')"
        :value="formatNumber(published.length, locale)"
        icon="mic"
        accent="warning"
      />
    </div>

    <div class="mt-6 surface-card rounded-2xl border p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-base font-semibold text-heading">{{ t('audience.byEpisode') }}</h2>
        <p class="text-xs text-muted">{{ t('audience.byEpisodeHint') }}</p>
      </div>
      <div class="mt-4">
        <ApexChart type="bar" :height="360" :series="byDownloadsSeries" :options="byDownloadsOptions" />
      </div>
    </div>

    <div class="mt-6 grid gap-6 xl:grid-cols-2">
      <div class="surface-card rounded-2xl border p-5">
        <h2 class="mb-5 text-base font-semibold text-heading">{{ t('audience.byPlatform') }}</h2>
        <PlatformBars :stats="podcast.platformStats" />
      </div>
      <div class="surface-card rounded-2xl border p-5">
        <h2 class="mb-3 text-base font-semibold text-heading">{{ t('audience.byCountry') }}</h2>
        <CountryList :stats="podcast.countryStats" />
      </div>
    </div>

    <div class="mt-6 surface-card rounded-2xl border p-5">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="min-w-0">
          <h2 class="text-base font-semibold text-heading">{{ t('audience.retention') }}</h2>
          <p class="mt-1 text-xs text-muted">{{ t('audience.retentionHint') }}</p>
        </div>
        <label class="flex shrink-0 items-center gap-2 text-sm text-muted">
          <span class="whitespace-nowrap">{{ t('audience.selectEpisode') }}</span>
          <select
            :value="selectedId ?? ''"
            class="focus-ring max-w-[16rem] rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            @change="selectedId = Number(($event.target as HTMLSelectElement).value)"
          >
            <option v-for="e in published" :key="e.id" :value="e.id">{{ e.number }}. {{ e.title }}</option>
          </select>
        </label>
      </div>

      <template v-if="selected">
        <div class="mt-6">
          <RetentionChart :retention="selected.retention" :duration-sec="selected.durationSec" />
        </div>
        <dl class="mt-6 grid gap-4 sm:grid-cols-3">
          <div class="rounded-xl border border-themed p-4">
            <dt class="text-xs text-muted">{{ t('audience.downloads') }}</dt>
            <dd class="mt-1 text-lg font-semibold text-heading">
              {{ formatNumber(selected.downloads, locale) }}
            </dd>
          </div>
          <div class="rounded-xl border border-themed p-4">
            <dt class="text-xs text-muted">{{ t('audience.listeners') }}</dt>
            <dd class="mt-1 text-lg font-semibold text-heading">
              {{ formatNumber(selected.uniqueListeners, locale) }}
            </dd>
          </div>
          <div class="rounded-xl border border-themed p-4">
            <dt class="text-xs text-muted">{{ t('audience.completion') }}</dt>
            <dd class="mt-1 text-lg font-semibold text-heading">
              {{ formatPercent(selected.completionRate, locale) }}
            </dd>
          </div>
        </dl>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { averageCompletion, publishedEpisodes, totalDownloads, totalUniqueListeners } from '@/data/query'
import { formatCompact, formatNumber, formatPercent } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/pc/KpiCard.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import PlatformBars from '@/components/pc/PlatformBars.vue'
import CountryList from '@/components/pc/CountryList.vue'
import RetentionChart from '@/components/pc/RetentionChart.vue'

const { t, locale } = useI18n()
usePageTitle(() => t('audience.title'))

const podcast = usePodcastStore()

const published = computed(() => publishedEpisodes(podcast.episodes))
const byDownloads = computed(() =>
  published.value
    .slice()
    .sort((a, b) => b.downloads - a.downloads)
    .slice(0, 10)
)

const selectedId = ref<number | null>(published.value[0]?.id ?? null)

watch(
  published,
  (rows) => {
    if (selectedId.value === null && rows.length) selectedId.value = rows[0].id
    if (selectedId.value !== null && !rows.some((e) => e.id === selectedId.value)) {
      selectedId.value = rows[0]?.id ?? null
    }
  },
  { immediate: true }
)

const selected = computed(() => published.value.find((e) => e.id === selectedId.value))

const byDownloadsSeries = computed(() => [
  { name: t('audience.downloads'), data: byDownloads.value.map((e) => e.downloads) },
])
const byDownloadsOptions = computed<ApexOptions>(() => ({
  plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: '65%' } },
  xaxis: { categories: byDownloads.value.map((e) => `${e.number}. ${e.title}`) },
  yaxis: { labels: { maxWidth: 220 } },
}))
</script>
