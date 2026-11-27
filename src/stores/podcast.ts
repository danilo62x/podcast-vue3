import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  COUNTRY_STATS,
  DISTRIBUTIONS,
  EPISODES,
  GUESTS,
  MONTHLY_DOWNLOADS,
  MONTHLY_SUBSCRIBERS,
  PLATFORM_STATS,
  SEASONS,
  SPONSORS,
} from '@/data/mock'
import { slugify } from '@/data/query'
import type {
  Chapter,
  CountryStat,
  Distribution,
  Episode,
  Guest,
  PlatformStat,
  Season,
  SeriesPoint,
  Sponsor,
  TranscriptLine,
} from '@/data/types'

const nextId = (rows: { id: number }[]) => (rows.length ? Math.max(...rows.map((r) => r.id)) + 1 : 1)

const cloneEpisode = (e: Episode): Episode => ({
  ...e,
  blocks: e.blocks.map((b) => ({ ...b, items: b.items ? [...b.items] : undefined })),
  chapters: e.chapters.map((c) => ({ ...c })),
  transcript: e.transcript.map((t) => ({ ...t })),
  guestIds: [...e.guestIds],
  tags: [...e.tags],
  retention: [...e.retention],
})

export type NewEpisodeInput = Partial<Omit<Episode, 'id'>> & { title: string }

/** Mantém os convidados coerentes com os episódios depois de qualquer mudança. */
function withGuestLinks(guests: Guest[], episodes: Episode[]): Guest[] {
  return guests.map((g) => ({
    ...g,
    episodeIds: episodes.filter((e) => e.guestIds.includes(g.id)).map((e) => e.id),
  }))
}

export const usePodcastStore = defineStore(
  'pc-data',
  () => {
    const episodes = ref<Episode[]>(EPISODES.map(cloneEpisode))
    const guests = ref<Guest[]>(
      GUESTS.map((g) => ({ ...g, links: g.links.map((l) => ({ ...l })), episodeIds: [...g.episodeIds] }))
    )
    const sponsors = ref<Sponsor[]>(SPONSORS.map((s) => ({ ...s, episodeIds: [...s.episodeIds] })))
    const seasons = ref<Season[]>(SEASONS.map((s) => ({ ...s })))
    const platformStats = ref<PlatformStat[]>(PLATFORM_STATS.map((p) => ({ ...p })))
    const countryStats = ref<CountryStat[]>(COUNTRY_STATS.map((c) => ({ ...c })))
    const distributions = ref<Distribution[]>(DISTRIBUTIONS.map((d) => ({ ...d })))
    const monthlyDownloads = ref<SeriesPoint[]>(MONTHLY_DOWNLOADS.map((p) => ({ ...p })))
    const monthlySubscribers = ref<SeriesPoint[]>(MONTHLY_SUBSCRIBERS.map((p) => ({ ...p })))

    // ---- Episódios ----
    function addEpisode(data: NewEpisodeInput): Episode {
      const season = data.season ?? Math.max(...seasons.value.map((s) => s.number))
      const episode: Episode = {
        id: nextId(episodes.value),
        slug: data.slug || slugify(data.title),
        number: data.number ?? Math.max(0, ...episodes.value.map((e) => e.number)) + 1,
        season,
        title: data.title,
        subtitle: data.subtitle ?? '',
        coverSeed: data.coverSeed ?? (slugify(data.title) || 'novo-episodio'),
        durationSec: data.durationSec ?? 1800,
        publishedAt: data.publishedAt ?? new Date().toISOString(),
        scheduledAt: data.scheduledAt ?? null,
        status: data.status ?? 'rascunho',
        blocks: data.blocks ?? [{ type: 'paragraph', text: '' }],
        chapters: data.chapters ?? [{ id: 1, title: 'Abertura', startSec: 0 }],
        transcript: data.transcript ?? [],
        guestIds: data.guestIds ?? [],
        tags: data.tags ?? [],
        explicit: data.explicit ?? false,
        downloads: 0,
        uniqueListeners: 0,
        completionRate: 0,
        retention: [],
      }
      const next = [...episodes.value, episode]
      episodes.value = next
      guests.value = withGuestLinks(guests.value, next)
      return episode
    }

    function updateEpisode(id: number, patch: Partial<Episode>) {
      const next = episodes.value.map((e) => (e.id === id ? { ...e, ...patch } : e))
      episodes.value = next
      guests.value = withGuestLinks(guests.value, next)
    }

    function removeEpisode(id: number) {
      const next = episodes.value.filter((e) => e.id !== id)
      episodes.value = next
      guests.value = withGuestLinks(guests.value, next)
      sponsors.value = sponsors.value.map((s) => ({
        ...s,
        episodeIds: s.episodeIds.filter((eid) => eid !== id),
      }))
    }

    function duplicateEpisode(id: number): Episode | undefined {
      const original = episodes.value.find((e) => e.id === id)
      if (!original) return undefined
      const copy: Episode = {
        ...cloneEpisode(original),
        id: nextId(episodes.value),
        number: Math.max(0, ...episodes.value.map((e) => e.number)) + 1,
        slug: `${original.slug}-copia`,
        title: `${original.title} (cópia)`,
        status: 'rascunho',
        scheduledAt: null,
        publishedAt: new Date().toISOString(),
        downloads: 0,
        uniqueListeners: 0,
        completionRate: 0,
        retention: [],
      }
      const next = [...episodes.value, copy]
      episodes.value = next
      guests.value = withGuestLinks(guests.value, next)
      return copy
    }

    function publishEpisode(id: number) {
      updateEpisode(id, {
        status: 'publicado',
        scheduledAt: null,
        publishedAt: new Date().toISOString(),
      })
    }

    function scheduleEpisode(id: number, isoDate: string) {
      updateEpisode(id, { status: 'agendado', scheduledAt: isoDate, publishedAt: isoDate })
    }

    function unpublishEpisode(id: number) {
      updateEpisode(id, { status: 'rascunho', scheduledAt: null })
    }

    // ---- Capítulos ----
    function addChapter(episodeId: number, title: string, startSec: number) {
      const episode = episodes.value.find((e) => e.id === episodeId)
      if (!episode) return
      const chapter: Chapter = {
        id: nextId(episode.chapters),
        title,
        startSec: Math.max(0, Math.min(Math.round(startSec), episode.durationSec)),
      }
      updateEpisode(episodeId, {
        chapters: [...episode.chapters, chapter].sort((a, b) => a.startSec - b.startSec),
      })
    }

    function updateChapter(episodeId: number, chapterId: number, patch: Partial<Chapter>) {
      const episode = episodes.value.find((e) => e.id === episodeId)
      if (!episode) return
      updateEpisode(episodeId, {
        chapters: episode.chapters.map((c) => (c.id === chapterId ? { ...c, ...patch } : c)),
      })
    }

    /** Arrastar o marcador na forma de onda — mantém a ordem por `startSec`. */
    function moveChapter(episodeId: number, chapterId: number, startSec: number) {
      const episode = episodes.value.find((e) => e.id === episodeId)
      if (!episode) return
      const clamped = Math.max(0, Math.min(Math.round(startSec), episode.durationSec - 1))
      updateEpisode(episodeId, {
        chapters: episode.chapters
          .map((c) => (c.id === chapterId ? { ...c, startSec: clamped } : c))
          .sort((a, b) => a.startSec - b.startSec),
      })
    }

    function removeChapter(episodeId: number, chapterId: number) {
      const episode = episodes.value.find((e) => e.id === episodeId)
      if (!episode) return
      updateEpisode(episodeId, {
        chapters: episode.chapters.filter((c) => c.id !== chapterId),
      })
    }

    // ---- Transcrição ----
    function updateTranscriptLine(episodeId: number, lineId: number, patch: Partial<TranscriptLine>) {
      const episode = episodes.value.find((e) => e.id === episodeId)
      if (!episode) return
      updateEpisode(episodeId, {
        transcript: episode.transcript.map((l) => (l.id === lineId ? { ...l, ...patch } : l)),
      })
    }

    function removeTranscriptLine(episodeId: number, lineId: number) {
      const episode = episodes.value.find((e) => e.id === episodeId)
      if (!episode) return
      updateEpisode(episodeId, {
        transcript: episode.transcript.filter((l) => l.id !== lineId),
      })
    }

    // ---- Convidados ----
    function addGuest(data: Omit<Guest, 'id' | 'episodeIds'>): Guest {
      const guest: Guest = {
        ...data,
        id: nextId(guests.value),
        slug: data.slug || slugify(data.name),
        episodeIds: [],
      }
      guests.value = [...guests.value, guest]
      return guest
    }

    function updateGuest(id: number, patch: Partial<Guest>) {
      guests.value = guests.value.map((g) => (g.id === id ? { ...g, ...patch } : g))
    }

    function removeGuest(id: number) {
      episodes.value = episodes.value.map((e) => ({
        ...e,
        guestIds: e.guestIds.filter((gid) => gid !== id),
      }))
      guests.value = guests.value.filter((g) => g.id !== id)
    }

    // ---- Patrocinadores ----
    function updateSponsor(id: number, patch: Partial<Sponsor>) {
      sponsors.value = sponsors.value.map((s) => (s.id === id ? { ...s, ...patch } : s))
    }

    function toggleSponsorEpisode(sponsorId: number, episodeId: number) {
      sponsors.value = sponsors.value.map((s) =>
        s.id === sponsorId
          ? {
              ...s,
              episodeIds: s.episodeIds.includes(episodeId)
                ? s.episodeIds.filter((id) => id !== episodeId)
                : [...s.episodeIds, episodeId].sort((a, b) => a - b),
            }
          : s
      )
    }

    function reset() {
      episodes.value = EPISODES.map(cloneEpisode)
      guests.value = GUESTS.map((g) => ({
        ...g,
        links: g.links.map((l) => ({ ...l })),
        episodeIds: [...g.episodeIds],
      }))
      sponsors.value = SPONSORS.map((s) => ({ ...s, episodeIds: [...s.episodeIds] }))
      seasons.value = SEASONS.map((s) => ({ ...s }))
      platformStats.value = PLATFORM_STATS.map((p) => ({ ...p }))
      countryStats.value = COUNTRY_STATS.map((c) => ({ ...c }))
      distributions.value = DISTRIBUTIONS.map((d) => ({ ...d }))
      monthlyDownloads.value = MONTHLY_DOWNLOADS.map((p) => ({ ...p }))
      monthlySubscribers.value = MONTHLY_SUBSCRIBERS.map((p) => ({ ...p }))
    }

    return {
      episodes,
      guests,
      sponsors,
      seasons,
      platformStats,
      countryStats,
      distributions,
      monthlyDownloads,
      monthlySubscribers,
      addEpisode,
      updateEpisode,
      removeEpisode,
      duplicateEpisode,
      publishEpisode,
      scheduleEpisode,
      unpublishEpisode,
      addChapter,
      updateChapter,
      moveChapter,
      removeChapter,
      updateTranscriptLine,
      removeTranscriptLine,
      addGuest,
      updateGuest,
      removeGuest,
      updateSponsor,
      toggleSponsorEpisode,
      reset,
    }
  },
  { persist: { key: 'pc-data' } }
)
