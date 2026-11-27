<template>
  <EmptyState
    v-if="!isNew && !existing"
    icon="mic"
    :title="t('episode.notFoundTitle')"
    :description="t('episode.notFoundDesc')"
  >
    <template #action>
      <RouterLink
        to="/app/episodios"
        class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        {{ t('editor.backToList') }}
      </RouterLink>
    </template>
  </EmptyState>

  <div v-else>
    <PageHeader
      :title="isNew ? t('editor.newTitle') : t('editor.editTitle')"
      :subtitle="isNew ? t('editor.newSubtitle') : draft.title || t('editor.untitled')"
      :crumbs="[
        { label: t('appNav.episodes'), href: '/app/episodios', icon: 'mic' },
        { label: isNew ? t('editor.newTitle') : draft.title || t('editor.untitled') },
      ]"
    >
      <template #action>
        <div class="flex flex-wrap items-center gap-2">
          <RouterLink
            v-if="!isNew && draft.status === 'publicado'"
            :to="`/episodio/${draft.slug}`"
            class="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="external-link" :size="15" />
            {{ t('editor.viewPublic') }}
          </RouterLink>
          <button
            type="button"
            class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="save"
          >
            <IconBase name="save" :size="16" />
            {{ t('common.save') }}
          </button>
        </div>
      </template>
    </PageHeader>

    <div class="surface-card rounded-2xl border p-5">
      <Tabs v-model="tab" :tabs="tabs">
        <!-- ---- Áudio ---- -->
        <div v-if="tab === 0" class="space-y-6">
          <ChapterMarkers
            :seed="draft.slug || 'novo-episodio'"
            :duration-sec="draft.durationSec"
            :position-sec="previewSec"
            :chapters="draft.chapters"
            :on-move="moveChapter"
            :on-rename="renameChapter"
            :on-remove="removeChapter"
            :on-add="addChapter"
            :on-seek="(sec) => (previewSec = sec)"
          />

          <div class="grid gap-5 lg:grid-cols-2">
            <div class="surface-card rounded-xl border p-4">
              <p class="text-sm font-medium text-heading">{{ t('editor.audio.durationTitle') }}</p>
              <p class="mt-1 text-xs text-muted">{{ t('editor.audio.durationHint') }}</p>
              <div class="mt-4 flex items-center gap-3">
                <input
                  type="range"
                  :min="300"
                  :max="7200"
                  :step="30"
                  :value="draft.durationSec"
                  :aria-label="t('editor.audio.durationTitle')"
                  class="h-1 min-w-0 flex-1 cursor-pointer"
                  @input="setDuration(Number(($event.target as HTMLInputElement).value))"
                />
                <span class="w-24 shrink-0 text-right font-mono text-sm text-heading tabular-nums">
                  {{ formatDurationLong(draft.durationSec) }}
                </span>
              </div>
            </div>

            <div class="surface-card rounded-xl border p-4">
              <p class="text-sm font-medium text-heading">{{ t('editor.audio.trimTitle') }}</p>
              <p class="mt-1 text-xs text-muted">{{ t('editor.audio.trimHint') }}</p>

              <div class="relative mt-4 h-10 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
                <div
                  class="absolute inset-y-0 bg-brand-500/25"
                  :style="{
                    left: `${(trimStart / draft.durationSec) * 100}%`,
                    width: `${(trimmed / draft.durationSec) * 100}%`,
                  }"
                />
                <div class="absolute inset-0 px-1 py-1 opacity-70">
                  <Waveform
                    :seed="draft.slug || 'novo-episodio'"
                    :duration-sec="draft.durationSec"
                    :position-sec="trimEnd"
                    :bars="64"
                    :height="32"
                  />
                </div>
              </div>

              <div class="mt-3 grid gap-3 sm:grid-cols-2">
                <label class="text-xs text-muted">
                  {{ t('editor.audio.trimStart') }}
                  <input
                    type="range"
                    :min="0"
                    :max="draft.durationSec"
                    :step="5"
                    :value="trimStart"
                    class="mt-1 h-1 w-full cursor-pointer"
                    @input="trimStart = Math.min(Number(($event.target as HTMLInputElement).value), trimEnd)"
                  />
                  <span class="font-mono">{{ formatClock(trimStart) }}</span>
                </label>
                <label class="text-xs text-muted">
                  {{ t('editor.audio.trimEnd') }}
                  <input
                    type="range"
                    :min="0"
                    :max="draft.durationSec"
                    :step="5"
                    :value="trimEnd"
                    class="mt-1 h-1 w-full cursor-pointer"
                    @input="trimEnd = Math.max(Number(($event.target as HTMLInputElement).value), trimStart)"
                  />
                  <span class="font-mono">{{ formatClock(trimEnd) }}</span>
                </label>
              </div>

              <p class="mt-3 text-xs font-medium text-body">
                {{ t('editor.audio.trimResult', { duration: formatDurationLong(trimmed) }) }}
              </p>
            </div>
          </div>
        </div>

        <!-- ---- Notas ---- -->
        <div v-else-if="tab === 1">
          <p class="text-sm font-medium text-heading">{{ t('editor.notes.title') }}</p>
          <p class="mt-1 mb-4 text-xs text-muted">{{ t('editor.notes.hint') }}</p>
          <BlockEditor :blocks="draft.blocks" :on-change="(blocks) => (draft.blocks = blocks)" />
        </div>

        <!-- ---- Convidados ---- -->
        <div v-else-if="tab === 2">
          <p class="text-sm font-medium text-heading">{{ t('editor.guests.title') }}</p>
          <p class="mt-1 text-xs text-muted">{{ t('editor.guests.hint') }}</p>
          <p class="mt-3 text-xs font-medium text-brand-600 dark:text-brand-400">
            {{ t('editor.guests.selected', { count: draft.guestIds.length }) }}
          </p>

          <EmptyState v-if="podcast.guests.length === 0" icon="users" :title="t('editor.guests.empty')" />
          <div v-else class="mt-4 grid gap-3 sm:grid-cols-2">
            <label
              v-for="guest in podcast.guests"
              :key="guest.id"
              :class="`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                draft.guestIds.includes(guest.id)
                  ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-500/10'
                  : 'border-themed'
              }`"
            >
              <input
                type="checkbox"
                :checked="draft.guestIds.includes(guest.id)"
                class="h-4 w-4 shrink-0 rounded border-themed accent-brand-500"
                @change="toggleGuest(guest.id)"
              />
              <img :src="guest.avatar" alt="" class="h-10 w-10 shrink-0 rounded-full object-cover" />
              <span class="min-w-0">
                <span class="block truncate text-sm font-medium text-heading">{{ guest.name }}</span>
                <span class="block truncate text-xs text-muted">{{ guest.role }}</span>
              </span>
            </label>
          </div>
        </div>

        <!-- ---- Transcrição ---- -->
        <div v-else-if="tab === 3">
          <p class="text-sm font-medium text-heading">{{ t('editor.transcriptTab.title') }}</p>
          <p class="mt-1 mb-4 text-xs text-muted">{{ t('editor.transcriptTab.hint') }}</p>

          <EmptyState
            v-if="draft.transcript.length === 0"
            icon="book-open"
            :title="t('editor.transcriptTab.empty')"
          />
          <div v-else class="space-y-2">
            <div v-for="line in draft.transcript" :key="line.id" class="surface-card rounded-xl border p-3">
              <div class="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  :title="t('editor.audio.goTo')"
                  class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-600"
                  @click="previewSec = line.startSec"
                >
                  <IconBase name="play" :size="13" />
                </button>
                <span class="font-mono text-xs text-muted tabular-nums">
                  {{ formatClock(line.startSec) }} – {{ formatClock(line.endSec) }}
                </span>
                <input
                  list="pc-speakers"
                  :value="line.speaker"
                  :aria-label="t('editor.transcriptTab.speaker')"
                  class="focus-ring w-32 rounded-lg border border-themed bg-transparent px-2 py-1 text-xs font-semibold text-body"
                  @input="patchLine(line.id, { speaker: ($event.target as HTMLInputElement).value })"
                />
                <button
                  type="button"
                  :aria-label="t('common.remove')"
                  class="ml-auto flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
                  @click="removeLine(line.id)"
                >
                  <IconBase name="trash" :size="14" />
                </button>
              </div>
              <textarea
                :value="line.text"
                :rows="2"
                :aria-label="t('editor.transcriptTab.text')"
                :class="`${control} mt-2`"
                @input="patchLine(line.id, { text: ($event.target as HTMLTextAreaElement).value })"
              />
            </div>
            <datalist id="pc-speakers">
              <option v-for="s in speakers" :key="s" :value="s" />
            </datalist>
          </div>
        </div>

        <!-- ---- Publicação ---- -->
        <div v-else class="grid gap-5 lg:grid-cols-[1fr_280px]">
          <div class="min-w-0 space-y-4">
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading" for="ep-title">
                {{ t('editor.publish.title') }}
              </label>
              <input
                id="ep-title"
                v-model="draft.title"
                :placeholder="t('editor.publish.titlePlaceholder')"
                :class="control"
              />
            </div>

            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading" for="ep-subtitle">
                {{ t('editor.publish.subtitle') }}
              </label>
              <input
                id="ep-subtitle"
                v-model="draft.subtitle"
                :placeholder="t('editor.publish.subtitlePlaceholder')"
                :class="control"
              />
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading" for="ep-slug">
                  {{ t('editor.publish.slug') }}
                </label>
                <input
                  id="ep-slug"
                  :value="draft.slug"
                  :class="control"
                  @input="draft.slug = slugify(($event.target as HTMLInputElement).value)"
                />
              </div>
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading" for="ep-cover">
                  {{ t('editor.publish.cover') }}
                </label>
                <input id="ep-cover" v-model="draft.coverSeed" :class="control" />
                <p class="mt-1 text-xs text-muted">{{ t('editor.publish.coverHint') }}</p>
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-3">
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading" for="ep-season">
                  {{ t('editor.publish.season') }}
                </label>
                <select id="ep-season" v-model.number="draft.season" :class="control">
                  <option v-for="s in podcast.seasons" :key="s.number" :value="s.number">
                    {{ t('episode.season', { season: s.number }) }}
                  </option>
                </select>
              </div>
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading" for="ep-number">
                  {{ t('editor.publish.number') }}
                </label>
                <input id="ep-number" v-model.number="draft.number" type="number" :min="1" :class="control" />
              </div>
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading" for="ep-status">
                  {{ t('editor.publish.status') }}
                </label>
                <select id="ep-status" v-model="draft.status" :class="control">
                  <option v-for="s in STATUSES" :key="s" :value="s">{{ t(`episodeStatuses.${s}`) }}</option>
                </select>
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading" for="ep-date">
                  {{ t('editor.publish.date') }}
                </label>
                <input
                  id="ep-date"
                  type="datetime-local"
                  :value="toLocalInput(draft.publishedAt)"
                  :class="control"
                  @input="draft.publishedAt = new Date(($event.target as HTMLInputElement).value).toISOString()"
                />
              </div>
              <div v-if="draft.status === 'agendado'">
                <label class="mb-1.5 block text-sm font-medium text-heading" for="ep-sched">
                  {{ t('editor.publish.scheduledAt') }}
                </label>
                <input
                  id="ep-sched"
                  type="datetime-local"
                  :value="toLocalInput(draft.scheduledAt ?? draft.publishedAt)"
                  :class="control"
                  @input="setScheduledAt(($event.target as HTMLInputElement).value)"
                />
              </div>
            </div>

            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading" for="ep-tags">
                {{ t('editor.publish.tags') }}
              </label>
              <input
                id="ep-tags"
                v-model="tagInput"
                :placeholder="t('editor.publish.tagsPlaceholder')"
                :class="control"
                @keydown.enter.prevent="addTag"
              />
              <div v-if="draft.tags.length > 0" class="mt-2 flex flex-wrap gap-2">
                <span
                  v-for="tag in draft.tags"
                  :key="tag"
                  class="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs text-body dark:bg-gray-800"
                >
                  {{ tag }}
                  <button
                    type="button"
                    :aria-label="t('common.remove')"
                    class="text-muted hover:text-error-500"
                    @click="draft.tags = draft.tags.filter((x) => x !== tag)"
                  >
                    <IconBase name="x" :size="12" />
                  </button>
                </span>
              </div>
            </div>

            <div class="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
              <div class="min-w-0">
                <p class="text-sm font-medium text-heading">{{ t('editor.publish.explicit') }}</p>
                <p class="mt-0.5 text-xs text-muted">{{ t('editor.publish.explicitHint') }}</p>
              </div>
              <SwitchToggle v-model="draft.explicit" />
            </div>
          </div>

          <aside class="min-w-0">
            <div class="surface-card rounded-xl border p-4">
              <img
                :src="pcImage(draft.coverSeed || 'novo-episodio', 480, 480)"
                alt=""
                class="aspect-square w-full rounded-lg object-cover"
              />
              <p class="mt-3 truncate text-sm font-semibold text-heading">
                {{ draft.title || t('editor.untitled') }}
              </p>
              <p class="mt-0.5 text-xs text-muted">
                {{ t('episode.seasonEpisode', { season: draft.season, number: draft.number }) }} ·
                {{ formatDurationLong(draft.durationSec) }}
              </p>
            </div>
          </aside>
        </div>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { useUiStore } from '@/stores/ui'
import { episodeById, slugify } from '@/data/query'
import { pcImage } from '@/data/mock'
import { formatClock, formatDurationLong } from '@/lib/format'
import type { Chapter, Episode, EpisodeStatus, TranscriptLine } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs from '@/components/ui/Tabs.vue'
import IconBase from '@/components/ui/IconBase.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ChapterMarkers from '@/components/pc/ChapterMarkers.vue'
import BlockEditor from '@/components/pc/BlockEditor.vue'
import Waveform from '@/components/pc/Waveform.vue'

const STATUSES: EpisodeStatus[] = ['rascunho', 'agendado', 'publicado']
const control = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body'

function toLocalInput(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`
}

const emptyDraft = (season: number): Episode => ({
  id: 0,
  slug: '',
  number: 0,
  season,
  title: '',
  subtitle: '',
  coverSeed: 'novo-episodio',
  durationSec: 2400,
  publishedAt: new Date().toISOString(),
  scheduledAt: null,
  status: 'rascunho',
  blocks: [{ type: 'paragraph', text: '' }],
  chapters: [{ id: 1, title: 'Abertura', startSec: 0 }],
  transcript: [],
  guestIds: [],
  tags: [],
  explicit: false,
  downloads: 0,
  uniqueListeners: 0,
  completionRate: 0,
  retention: [],
})

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const podcast = usePodcastStore()
const ui = useUiStore()

const id = computed(() => (route.params.id as string) ?? '')
const isNew = computed(() => id.value === 'novo')
const existing = computed(() =>
  isNew.value ? undefined : episodeById(podcast.episodes, Number(id.value))
)

const draft = ref<Episode>(
  existing.value
    ? structuredCloneEpisode(existing.value)
    : emptyDraft(podcast.seasons[podcast.seasons.length - 1]?.number ?? 1)
)
const tab = ref(0)
/**
 * Cursor local da onda do estúdio — o player global fica fora do `AppLayout`,
 * então mexer aqui não interfere no que está tocando no site público.
 */
const previewSec = ref(0)
const tagInput = ref('')
const trimStart = ref(0)
const trimEnd = ref(draft.value.durationSec)

function structuredCloneEpisode(e: Episode): Episode {
  return {
    ...e,
    blocks: e.blocks.map((b) => ({ ...b, items: b.items ? [...b.items] : undefined })),
    chapters: e.chapters.map((c) => ({ ...c })),
    transcript: e.transcript.map((l) => ({ ...l })),
    guestIds: [...e.guestIds],
    tags: [...e.tags],
    retention: [...e.retention],
  }
}

watch(
  existing,
  (value) => {
    if (!value) return
    draft.value = structuredCloneEpisode(value)
    trimStart.value = 0
    trimEnd.value = value.durationSec
    previewSec.value = 0
  },
  { immediate: false }
)

usePageTitle(() => (isNew.value ? t('editor.newTitle') : draft.value.title || t('editor.untitled')))

const tabs = computed(() => [
  { label: t('editor.tabs.audio'), icon: 'waveform' },
  { label: t('editor.tabs.notes'), icon: 'file-text' },
  { label: t('editor.tabs.guests'), icon: 'users' },
  { label: t('editor.tabs.transcript'), icon: 'book-open' },
  { label: t('editor.tabs.publish'), icon: 'upload' },
])

const trimmed = computed(() => Math.max(0, trimEnd.value - trimStart.value))

const speakers = computed(() =>
  Array.from(new Set(draft.value.transcript.map((l) => l.speaker))).sort()
)

function save() {
  if (isNew.value) {
    const created = podcast.addEpisode({
      ...draft.value,
      title: draft.value.title || t('editor.untitled'),
      slug: draft.value.slug || slugify(draft.value.title || 'novo-episodio'),
    })
    ui.notifySuccess(t('editor.created'))
    router.push(`/app/episodios/${created.id}`)
    return
  }
  podcast.updateEpisode(draft.value.id, structuredCloneEpisode(draft.value))
  ui.notifySuccess(t('editor.saved'))
}

function setDuration(value: number) {
  draft.value.durationSec = value
  trimStart.value = Math.min(trimStart.value, value)
  trimEnd.value = Math.min(trimEnd.value, value)
}

function setScheduledAt(value: string) {
  const iso = new Date(value).toISOString()
  draft.value.scheduledAt = iso
  draft.value.publishedAt = iso
}

// ---- Capítulos ----
function moveChapter(chapterId: number, startSec: number) {
  draft.value.chapters = draft.value.chapters
    .map((c) =>
      c.id === chapterId
        ? { ...c, startSec: Math.max(0, Math.min(Math.round(startSec), draft.value.durationSec - 1)) }
        : c
    )
    .sort((a, b) => a.startSec - b.startSec)
}

function renameChapter(chapterId: number, title: string) {
  draft.value.chapters = draft.value.chapters.map((c) => (c.id === chapterId ? { ...c, title } : c))
}

function removeChapter(chapterId: number) {
  draft.value.chapters = draft.value.chapters.filter((c) => c.id !== chapterId)
}

function addChapter() {
  const nextId = draft.value.chapters.length ? Math.max(...draft.value.chapters.map((c) => c.id)) + 1 : 1
  const chapter: Chapter = {
    id: nextId,
    title: t('editor.audio.chapterTitle'),
    startSec: Math.min(previewSec.value, draft.value.durationSec - 1),
  }
  draft.value.chapters = [...draft.value.chapters, chapter].sort((a, b) => a.startSec - b.startSec)
}

// ---- Transcrição ----
function patchLine(lineId: number, next: Partial<TranscriptLine>) {
  draft.value.transcript = draft.value.transcript.map((l) => (l.id === lineId ? { ...l, ...next } : l))
}

function removeLine(lineId: number) {
  draft.value.transcript = draft.value.transcript.filter((l) => l.id !== lineId)
}

// ---- Convidados ----
function toggleGuest(guestId: number) {
  draft.value.guestIds = draft.value.guestIds.includes(guestId)
    ? draft.value.guestIds.filter((g) => g !== guestId)
    : [...draft.value.guestIds, guestId]
}

// ---- Tags ----
function addTag() {
  const value = tagInput.value.trim()
  if (!value || draft.value.tags.includes(value)) return
  draft.value.tags = [...draft.value.tags, value]
  tagInput.value = ''
}
</script>
