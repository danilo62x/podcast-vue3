<template>
  <div>
    <PageHeader :title="t('episodesAdmin.title')" :subtitle="t('episodesAdmin.subtitle')">
      <template #action>
        <RouterLink
          to="/app/episodios/novo"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="plus" :size="16" />
          {{ t('episodesAdmin.new') }}
        </RouterLink>
      </template>
    </PageHeader>

    <FilterBar v-model:search="term" :search-placeholder="t('episodesAdmin.searchPlaceholder')">
      <FilterSelect v-model:value="status" :label="t('common.status')">
        <option value="all">{{ t('episodesAdmin.allStatus') }}</option>
        <option v-for="s in STATUSES" :key="s" :value="s">{{ t(`episodeStatuses.${s}`) }}</option>
      </FilterSelect>
      <FilterSelect v-model:value="season" :label="t('episodesAdmin.table.season')">
        <option value="all">{{ t('episodesAdmin.allSeasons') }}</option>
        <option v-for="s in podcast.seasons" :key="s.number" :value="String(s.number)">
          {{ t('episode.season', { season: s.number }) }}
        </option>
      </FilterSelect>
    </FilterBar>

    <div v-if="rows.length === 0" class="surface-card rounded-2xl border">
      <EmptyState
        icon="mic"
        :title="t('episodesAdmin.emptyTitle')"
        :description="t('episodesAdmin.emptyDesc')"
      >
        <template #action>
          <RouterLink
            to="/app/episodios/novo"
            class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" :size="16" />
            {{ t('episodesAdmin.new') }}
          </RouterLink>
        </template>
      </EmptyState>
    </div>
    <DataTable v-else :columns="columns" :data="rows" :page-size="10" :searchable="false" />

    <!-- ---- Agendar ---- -->
    <ModalBase
      :open="scheduling !== null"
      :title="t('episodesAdmin.scheduleTitle')"
      :subtitle="scheduling?.title"
      @close="scheduling = null"
    >
      <label class="block text-sm font-medium text-heading" for="schedule-at">
        {{ t('episodesAdmin.scheduleDate') }}
      </label>
      <input
        id="schedule-at"
        v-model="scheduleAt"
        type="datetime-local"
        class="focus-ring mt-2 w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body"
      />
      <p class="mt-2 text-xs text-muted">{{ t('episodesAdmin.scheduleHint') }}</p>

      <template #footer="{ close }">
        <button
          type="button"
          class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="close()"
        >
          {{ t('common.cancel') }}
        </button>
        <button
          type="button"
          class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="confirmSchedule"
        >
          {{ t('common.save') }}
        </button>
      </template>
    </ModalBase>

    <!-- ---- Excluir ---- -->
    <ModalBase
      :open="removing !== null"
      :title="t('episodesAdmin.confirmRemove')"
      :subtitle="removing?.title"
      @close="removing = null"
    >
      <p class="text-sm text-muted">{{ t('episodesAdmin.confirmRemoveDesc') }}</p>

      <template #footer="{ close }">
        <button
          type="button"
          class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="close()"
        >
          {{ t('common.cancel') }}
        </button>
        <button
          type="button"
          class="rounded-lg bg-error-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-error-600"
          @click="confirmRemove"
        >
          {{ t('common.remove') }}
        </button>
      </template>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { useUiStore } from '@/stores/ui'
import { episodeText } from '@/data/query'
import { pcImage } from '@/data/mock'
import { formatDate, formatDurationLong, formatNumber } from '@/lib/format'
import type { Episode, EpisodeStatus } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import EpisodeStatusPill from '@/components/pc/EpisodeStatusPill.vue'
import CountdownBadge from '@/components/pc/CountdownBadge.vue'

const STATUSES: EpisodeStatus[] = ['rascunho', 'agendado', 'publicado']

/** Data local no formato aceito por `<input type="datetime-local">`. */
function toLocalInput(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`
}

const { t, locale } = useI18n()
usePageTitle(() => t('episodesAdmin.title'))

const router = useRouter()
const podcast = usePodcastStore()
const ui = useUiStore()

const term = ref('')
const status = ref<string>('all')
const season = ref<string>('all')

const scheduling = ref<Episode | null>(null)
const scheduleAt = ref('')
const removing = ref<Episode | null>(null)

const rows = computed(() => {
  const q = term.value.trim().toLowerCase()
  return podcast.episodes
    .filter((e) => {
      if (q && !episodeText(e).includes(q)) return false
      if (status.value !== 'all' && e.status !== status.value) return false
      if (season.value !== 'all' && e.season !== Number(season.value)) return false
      return true
    })
    .sort((a, b) => b.number - a.number)
})

function openSchedule(episode: Episode) {
  scheduling.value = episode
  scheduleAt.value = toLocalInput(episode.scheduledAt ?? new Date(Date.now() + 86400000).toISOString())
}

function confirmSchedule() {
  if (!scheduling.value || !scheduleAt.value) return
  podcast.scheduleEpisode(scheduling.value.id, new Date(scheduleAt.value).toISOString())
  ui.notifySuccess(t('episodesAdmin.scheduled'))
  scheduling.value = null
}

function confirmRemove() {
  if (removing.value) podcast.removeEpisode(removing.value.id)
  ui.notifySuccess(t('episodesAdmin.removed'))
  removing.value = null
}

const actionBtn = 'flex h-8 w-8 items-center justify-center rounded-lg text-muted transition'

const columns = computed<ColumnDef<Episode, any>[]>(() => [
  {
    id: 'episode',
    header: t('episodesAdmin.table.episode'),
    accessorFn: (row: Episode) => row.title,
    cell: ({ row }) => {
      const e = row.original
      return h('div', { class: 'flex min-w-0 items-center gap-3' }, [
        h('img', {
          src: pcImage(e.coverSeed, 96, 96),
          alt: '',
          class: 'hidden h-10 w-10 shrink-0 rounded-lg object-cover sm:block',
        }),
        h('div', { class: 'min-w-0' }, [
          h(
            RouterLink,
            {
              to: `/app/episodios/${e.id}`,
              class: 'block max-w-[16rem] truncate font-medium text-heading hover:text-brand-600',
            },
            () => `${e.number}. ${e.title}`
          ),
          h('span', { class: 'block max-w-[16rem] truncate text-xs text-muted' }, e.subtitle),
        ]),
      ])
    },
  },
  {
    id: 'season',
    header: t('episodesAdmin.table.season'),
    accessorFn: (row: Episode) => row.season,
    cell: ({ row }) => h('span', { class: 'text-muted tabular-nums' }, String(row.original.season)),
  },
  {
    id: 'duration',
    header: t('episodesAdmin.table.duration'),
    accessorFn: (row: Episode) => row.durationSec,
    cell: ({ row }) =>
      h('span', { class: 'whitespace-nowrap text-muted' }, formatDurationLong(row.original.durationSec)),
  },
  {
    id: 'downloads',
    header: t('episodesAdmin.table.downloads'),
    accessorFn: (row: Episode) => row.downloads,
    cell: ({ row }) =>
      h(
        'span',
        { class: 'tabular-nums text-muted' },
        row.original.status === 'publicado' ? formatNumber(row.original.downloads, locale.value) : '—'
      ),
  },
  {
    id: 'date',
    header: t('episodesAdmin.table.date'),
    accessorFn: (row: Episode) => row.publishedAt,
    cell: ({ row }) =>
      h(
        'span',
        { class: 'whitespace-nowrap text-muted' },
        formatDate(row.original.publishedAt, locale.value)
      ),
  },
  {
    id: 'status',
    header: t('episodesAdmin.table.status'),
    accessorFn: (row: Episode) => row.status,
    cell: ({ row }) =>
      h('div', { class: 'flex flex-wrap items-center gap-2' }, [
        h(EpisodeStatusPill, { status: row.original.status }),
        row.original.status === 'agendado' && row.original.scheduledAt
          ? h(CountdownBadge, { scheduledAt: row.original.scheduledAt })
          : null,
      ])
  },
  {
    id: 'actions',
    header: t('common.actions'),
    enableSorting: false,
    cell: ({ row }) => {
      const e = row.original
      return h('div', { class: 'flex items-center justify-end gap-1' }, [
        h(
          'button',
          {
            type: 'button',
            title: t('episodesAdmin.open'),
            class: `${actionBtn} hover:text-brand-600`,
            onClick: () => router.push(`/app/episodios/${e.id}`),
          },
          [h(IconBase, { name: 'edit', size: 15 })]
        ),
        e.status !== 'publicado'
          ? h(
              'button',
              {
                type: 'button',
                title: t('episodesAdmin.publish'),
                class: `${actionBtn} hover:text-success-600`,
                onClick: () => {
                  podcast.publishEpisode(e.id)
                  ui.notifySuccess(t('episodesAdmin.published'))
                },
              },
              [h(IconBase, { name: 'upload', size: 15 })]
            )
          : h(
              'button',
              {
                type: 'button',
                title: t('episodesAdmin.unpublish'),
                class: `${actionBtn} hover:text-warning-600`,
                onClick: () => {
                  podcast.unpublishEpisode(e.id)
                  ui.notifySuccess(t('episodesAdmin.unpublished'))
                },
              },
              [h(IconBase, { name: 'file-text', size: 15 })]
            ),
        h(
          'button',
          {
            type: 'button',
            title: t('episodesAdmin.schedule'),
            class: `${actionBtn} hover:text-brand-600`,
            onClick: () => openSchedule(e),
          },
          [h(IconBase, { name: 'calendar-clock', size: 15 })]
        ),
        h(
          'button',
          {
            type: 'button',
            title: t('episodesAdmin.duplicate'),
            class: `${actionBtn} hover:text-brand-600`,
            onClick: () => {
              podcast.duplicateEpisode(e.id)
              ui.notifySuccess(t('episodesAdmin.duplicated'))
            },
          },
          [h(IconBase, { name: 'copy', size: 15 })]
        ),
        h(
          'button',
          {
            type: 'button',
            title: t('common.remove'),
            class: `${actionBtn} hover:text-error-500`,
            onClick: () => (removing.value = e),
          },
          [h(IconBase, { name: 'trash', size: 15 })]
        ),
      ])
    },
  },
])
</script>
