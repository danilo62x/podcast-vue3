<template>
  <div v-if="!guest" class="mx-auto max-w-3xl px-4 py-20 sm:px-6">
    <EmptyState icon="users" :title="t('guest.notFoundTitle')" :description="t('guest.notFoundDesc')">
      <template #action>
        <RouterLink
          to="/episodios"
          class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="arrow-right" :size="16" />
          {{ t('guest.back') }}
        </RouterLink>
      </template>
    </EmptyState>
  </div>

  <div v-else class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
    <div class="grid gap-8 lg:grid-cols-[320px_1fr]">
      <aside class="min-w-0">
        <div class="surface-card rounded-2xl border p-6 shadow-theme-sm">
          <img :src="guest.avatar" :alt="guest.name" class="h-24 w-24 rounded-full object-cover" />
          <p class="mt-5 text-xs font-semibold tracking-wider text-brand-600 uppercase dark:text-brand-400">
            {{ t('guest.eyebrow') }}
          </p>
          <h1 class="mt-1 text-xl font-bold text-heading">{{ guest.name }}</h1>
          <p class="text-sm text-muted">{{ guest.role }}</p>
          <p class="mt-4 text-sm leading-relaxed text-body">{{ guest.bio }}</p>

          <div v-if="guest.links.length > 0" class="mt-6">
            <h2 class="text-xs font-semibold tracking-wider text-muted uppercase">{{ t('guest.links') }}</h2>
            <div class="mt-3 flex flex-col gap-2">
              <a
                v-for="link in guest.links"
                :key="link.href"
                :href="link.href"
                target="_blank"
                rel="noreferrer noopener"
                class="inline-flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
              >
                <IconBase name="external-link" :size="15" class-name="shrink-0" />
                <span class="truncate">{{ link.label }}</span>
              </a>
            </div>
          </div>

          <p class="mt-6 inline-flex items-center gap-1.5 text-xs text-muted">
            <IconBase name="mic" :size="14" />
            {{ t('guest.episodeCount', { count: guestEpisodes.length }) }}
          </p>
        </div>
      </aside>

      <section class="min-w-0">
        <h2 class="text-lg font-semibold text-heading">{{ t('guest.episodes') }}</h2>
        <div v-if="guestEpisodes.length === 0" class="surface-card mt-4 rounded-2xl border">
          <EmptyState icon="mic" :title="t('episodes.emptyTitle')" :description="t('episodes.emptyDesc')" />
        </div>
        <div v-else class="mt-4 grid gap-5 sm:grid-cols-2">
          <EpisodeCard v-for="episode in guestEpisodes" :key="episode.id" :episode="episode" />
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { episodesOfGuest, guestBySlug } from '@/data/query'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import EpisodeCard from '@/components/pc/EpisodeCard.vue'

const { t } = useI18n()
const route = useRoute()
const podcast = usePodcastStore()

const slug = computed(() => (route.params.slug as string) ?? '')
const guest = computed(() => guestBySlug(podcast.guests, slug.value))

usePageTitle(() => guest.value?.name ?? '')

const guestEpisodes = computed(() =>
  guest.value ? episodesOfGuest(podcast.episodes, guest.value.id) : []
)
</script>
