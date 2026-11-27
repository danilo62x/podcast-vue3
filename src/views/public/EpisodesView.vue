<template>
  <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
    <header class="max-w-2xl">
      <p class="text-xs font-semibold tracking-wider text-brand-600 uppercase dark:text-brand-400">
        {{ t('episodes.eyebrow') }}
      </p>
      <h1 class="mt-2 text-title-sm font-bold text-heading">{{ t('episodes.title') }}</h1>
      <p class="mt-2 text-sm text-muted">{{ t('episodes.subtitle') }}</p>
    </header>

    <div class="mt-8">
      <FilterBar v-model:search="term" :search-placeholder="t('episodes.searchPlaceholder')">
        <FilterSelect v-model:value="season" :label="t('episodes.season')">
          <option value="all">{{ t('episodes.allSeasons') }}</option>
          <option v-for="s in podcast.seasons" :key="s.number" :value="String(s.number)">
            {{ t('episode.season', { season: s.number }) }} — {{ s.title }}
          </option>
        </FilterSelect>

        <FilterSelect v-model:value="guestId" :label="t('episodes.guest')">
          <option value="all">{{ t('episodes.allGuests') }}</option>
          <option v-for="g in podcast.guests" :key="g.id" :value="String(g.id)">{{ g.name }}</option>
        </FilterSelect>

        <FilterSelect v-model:value="duration" :label="t('episodes.duration')">
          <option v-for="d in DURATIONS" :key="d" :value="d">{{ t(`episodes.durations.${d}`) }}</option>
        </FilterSelect>

        <FilterSelect v-model:value="sort" :label="t('episodes.sort')">
          <option v-for="s in SORTS" :key="s" :value="s">{{ t(`episodes.sorts.${s}`) }}</option>
        </FilterSelect>

        <template v-if="hasFilters" #action>
          <button
            type="button"
            class="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="clearFilters"
          >
            <IconBase name="x" :size="14" />
            {{ t('common.clear') }}
          </button>
        </template>
      </FilterBar>

      <p class="mb-5 text-sm text-muted">{{ t('episodes.count', { count: rows.length }) }}</p>

      <div v-if="pageRows.length === 0" class="surface-card rounded-2xl border">
        <EmptyState icon="mic" :title="t('episodes.emptyTitle')" :description="t('episodes.emptyDesc')">
          <template #action>
            <button
              type="button"
              class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
              @click="clearFilters"
            >
              {{ t('common.clear') }}
            </button>
          </template>
        </EmptyState>
      </div>

      <template v-else>
        <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <EpisodeCard v-for="episode in pageRows" :key="episode.id" :episode="episode" />
        </div>
        <div class="mt-10">
          <Pagination :page="page" :total-pages="totalPages" @change="page = $event" />
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { filterEpisodes, publishedEpisodes, type EpisodeFilters } from '@/data/query'
import EpisodeCard from '@/components/pc/EpisodeCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Pagination from '@/components/ui/Pagination.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import IconBase from '@/components/ui/IconBase.vue'

const PER_PAGE = 9
const DURATIONS = ['all', 'curto', 'medio', 'longo'] as const
const SORTS = ['recentes', 'antigos', 'populares', 'longos', 'curtos'] as const

const { t } = useI18n()
usePageTitle(() => t('episodes.title'))

const podcast = usePodcastStore()
const route = useRoute()
const router = useRouter()

const term = ref('')
const season = ref<string>((route.query.temporada as string) ?? 'all')
const guestId = ref<string>('all')
const duration = ref<string>('all')
const sort = ref<string>('recentes')
const page = ref(1)

const published = computed(() => publishedEpisodes(podcast.episodes))

const rows = computed(() =>
  filterEpisodes(published.value, {
    term: term.value,
    season: season.value === 'all' ? 'all' : Number(season.value),
    guestId: guestId.value === 'all' ? 'all' : Number(guestId.value),
    duration: duration.value as NonNullable<EpisodeFilters['duration']>,
    sort: sort.value as NonNullable<EpisodeFilters['sort']>,
  })
)

watch([term, season, guestId, duration, sort], () => (page.value = 1))

// A temporada escolhida vira endereço, para o link da home funcionar.
watch(season, (value) => {
  const query = { ...route.query }
  if (value === 'all') delete query.temporada
  else query.temporada = value
  router.replace({ query })
})

const totalPages = computed(() => Math.max(1, Math.ceil(rows.value.length / PER_PAGE)))
const pageRows = computed(() => rows.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE))

const hasFilters = computed(
  () => Boolean(term.value) || season.value !== 'all' || guestId.value !== 'all' || duration.value !== 'all'
)

function clearFilters() {
  term.value = ''
  season.value = 'all'
  guestId.value = 'all'
  duration.value = 'all'
  sort.value = 'recentes'
}
</script>
