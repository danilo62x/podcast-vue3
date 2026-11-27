<template>
  <div>
    <PageHeader :title="t('distribution.title')" :subtitle="t('distribution.subtitle')" />

    <!-- ---- Feed ---- -->
    <div class="surface-card rounded-2xl border p-5">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-center">
        <span
          class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-warning-50 text-warning-600 dark:bg-warning-500/15"
        >
          <IconBase name="rss" :size="22" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="text-sm font-semibold text-heading">{{ t('distribution.feedTitle') }}</p>
          <p class="mt-0.5 truncate font-mono text-xs text-muted">{{ SHOW.feedUrl }}</p>
          <p class="mt-1 text-xs text-muted">{{ t('distribution.feedHint') }}</p>
        </div>
        <button
          type="button"
          class="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="copyUrl"
        >
          <IconBase name="copy" :size="15" />
          {{ t('distribution.copyUrl') }}
        </button>
      </div>
    </div>

    <!-- ---- Prévia do XML ---- -->
    <div class="mt-6">
      <RssPreview :episodes="podcast.episodes" :limit="3" />
    </div>

    <!-- ---- Plataformas ---- -->
    <div class="mt-6 surface-card rounded-2xl border p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-base font-semibold text-heading">{{ t('distribution.platforms') }}</h2>
        <p class="text-xs text-muted">{{ t('distribution.platformsHint') }}</p>
      </div>

      <div class="mt-4 grid gap-3 lg:grid-cols-2">
        <div
          v-for="d in podcast.distributions"
          :key="d.platform"
          class="flex flex-col gap-3 rounded-xl border border-themed p-4 sm:flex-row sm:items-center"
        >
          <span
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-body dark:bg-gray-800"
          >
            <IconBase :name="PLATFORM_ICON[d.platform]" :size="20" />
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <p class="text-sm font-semibold text-heading">{{ d.platform }}</p>
              <FeedStatePill :state="d.state" />
            </div>
            <p class="mt-1 text-xs text-muted">
              {{ t('distribution.followers') }}: {{ formatNumber(d.followers, locale) }} ·
              {{ t('distribution.lastSync') }}: {{ formatDateTime(d.lastSyncAt, locale) }}
            </p>
          </div>
          <div class="flex shrink-0 items-center gap-2">
            <button
              type="button"
              :title="t('distribution.resync')"
              class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600"
              @click="ui.notifySuccess(t('distribution.resynced'))"
            >
              <IconBase name="refresh-cw" :size="15" />
            </button>
            <a
              :href="d.url"
              target="_blank"
              rel="noreferrer noopener"
              :title="t('distribution.open')"
              class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600"
            >
              <IconBase name="external-link" :size="15" />
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- ---- Patrocinadores ---- -->
    <div class="mt-6 surface-card rounded-2xl border p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="min-w-0">
          <h2 class="text-base font-semibold text-heading">{{ t('distribution.sponsors') }}</h2>
          <p class="mt-1 text-xs text-muted">{{ t('distribution.sponsorsHint') }}</p>
        </div>
        <p class="text-sm font-semibold text-success-600">
          {{ t('sponsors.totalRevenue') }}: {{ formatCurrency(totalSponsorRevenue(podcast.sponsors), locale) }}
        </p>
      </div>

      <div class="mt-4 space-y-3">
        <SponsorRow
          v-for="sponsor in podcast.sponsors"
          :key="sponsor.id"
          :sponsor="sponsor"
          :on-edit="(s) => (editing = s)"
        />
      </div>
    </div>

    <!-- ---- Editar patrocinador ---- -->
    <ModalBase
      :open="editing !== null"
      size="lg"
      :title="t('sponsors.editTitle')"
      :subtitle="editing?.name"
      @close="editing = null"
    >
      <div v-if="editing" class="space-y-4">
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading" for="sp-name">
              {{ t('sponsors.name') }}
            </label>
            <input
              id="sp-name"
              :value="editing.name"
              :class="control"
              @input="patchSponsor({ name: ($event.target as HTMLInputElement).value })"
            />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading" for="sp-slot">
              {{ t('sponsors.slot') }}
            </label>
            <select
              id="sp-slot"
              :value="editing.slot"
              :class="control"
              @change="patchSponsor({ slot: ($event.target as HTMLSelectElement).value as AdSlot })"
            >
              <option v-for="s in SLOTS" :key="s" :value="s">{{ t(`adSlots.${s}`) }}</option>
            </select>
          </div>
        </div>

        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading" for="sp-cpm">
            {{ t('sponsors.cpmField') }}
          </label>
          <input
            id="sp-cpm"
            type="number"
            :min="0"
            :value="editing.cpm"
            :class="control"
            @input="patchSponsor({ cpm: Number(($event.target as HTMLInputElement).value) })"
          />
        </div>

        <div>
          <p class="mb-2 text-sm font-medium text-heading">{{ t('sponsors.episodes') }}</p>
          <div class="max-h-56 space-y-1 overflow-y-auto rounded-lg border border-themed p-2">
            <label
              v-for="episode in published"
              :key="episode.id"
              class="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <input
                type="checkbox"
                :checked="editing.episodeIds.includes(episode.id)"
                class="h-4 w-4 shrink-0 rounded border-themed accent-brand-500"
                @change="toggleEpisode(episode.id)"
              />
              <span class="min-w-0 truncate text-body">{{ episode.number }}. {{ episode.title }}</span>
            </label>
          </div>
        </div>
      </div>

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
          @click="saveSponsor"
        >
          {{ t('common.save') }}
        </button>
      </template>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { useUiStore } from '@/stores/ui'
import { publishedEpisodes, totalSponsorRevenue } from '@/data/query'
import { SHOW } from '@/data/mock'
import { formatCurrency, formatDateTime, formatNumber } from '@/lib/format'
import { PLATFORM_ICON } from '@/lib/platform'
import type { AdSlot, Sponsor } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import IconBase from '@/components/ui/IconBase.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import RssPreview from '@/components/pc/RssPreview.vue'
import SponsorRow from '@/components/pc/SponsorRow.vue'
import FeedStatePill from '@/components/pc/FeedStatePill.vue'

const SLOTS: AdSlot[] = ['pre-roll', 'mid-roll', 'pos-roll']
const control = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body'

const { t, locale } = useI18n()
usePageTitle(() => t('distribution.title'))

const podcast = usePodcastStore()
const ui = useUiStore()

const editing = ref<Sponsor | null>(null)
const published = computed(() => publishedEpisodes(podcast.episodes))

function patchSponsor(patch: Partial<Sponsor>) {
  if (!editing.value) return
  podcast.updateSponsor(editing.value.id, patch)
  editing.value = { ...editing.value, ...patch }
}

function toggleEpisode(episodeId: number) {
  if (!editing.value) return
  podcast.toggleSponsorEpisode(editing.value.id, episodeId)
  const has = editing.value.episodeIds.includes(episodeId)
  editing.value = {
    ...editing.value,
    episodeIds: has
      ? editing.value.episodeIds.filter((id) => id !== episodeId)
      : [...editing.value.episodeIds, episodeId],
  }
}

function saveSponsor() {
  ui.notifySuccess(t('sponsors.saved'))
  editing.value = null
}

async function copyUrl() {
  try {
    await navigator.clipboard.writeText(SHOW.feedUrl)
    ui.notifySuccess(t('distribution.copied'))
  } catch {
    ui.notifyError(t('distribution.copyFailed'))
  }
}
</script>
