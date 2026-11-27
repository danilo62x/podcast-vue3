<template>
  <div>
    <!-- ---- Sobre o programa ---- -->
    <section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="grid gap-10 lg:grid-cols-[1fr_360px]">
        <div class="min-w-0">
          <p class="text-xs font-semibold tracking-wider text-brand-600 uppercase dark:text-brand-400">
            {{ t('about.eyebrow') }}
          </p>
          <h1 class="mt-2 text-title-sm font-bold text-heading">{{ t('about.title') }}</h1>
          <p class="mt-3 text-base text-muted">{{ t('about.subtitle') }}</p>
          <p class="mt-6 text-sm leading-relaxed text-body">{{ t('about.showText1') }}</p>
          <p class="mt-4 text-sm leading-relaxed text-body">{{ t('about.showText2') }}</p>

          <dl class="mt-8 grid gap-4 sm:grid-cols-2">
            <div class="surface-card rounded-xl border p-4">
              <dt class="text-xs text-muted">{{ t('settings.show.category') }}</dt>
              <dd class="mt-1 text-sm font-semibold text-heading">
                {{ SHOW.category }} · {{ SHOW.subcategory }}
              </dd>
            </div>
            <div class="surface-card rounded-xl border p-4">
              <dt class="text-xs text-muted">{{ t('settings.show.email') }}</dt>
              <dd class="mt-1 text-sm font-semibold break-all text-heading">{{ SHOW.email }}</dd>
            </div>
          </dl>
        </div>

        <div class="min-w-0">
          <img
            :src="pcImage(SHOW.coverSeed, 640, 640)"
            :alt="SHOW.name"
            class="aspect-square w-full rounded-2xl object-cover shadow-theme-md"
          />
        </div>
      </div>
    </section>

    <!-- ---- Apresentadores ---- -->
    <section class="border-y border-themed bg-gray-50/60 py-12 dark:bg-gray-900/40">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header class="max-w-2xl">
          <h2 class="text-title-sm font-bold text-heading">{{ t('about.hostsTitle') }}</h2>
          <p class="mt-2 text-sm text-muted">{{ t('about.hostsSubtitle') }}</p>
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
      </div>
    </section>

    <!-- ---- Patrocínio / mídia kit ---- -->
    <section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <header class="max-w-2xl">
        <h2 class="text-title-sm font-bold text-heading">{{ t('about.sponsorTitle') }}</h2>
        <p class="mt-2 text-sm text-muted">{{ t('about.sponsorSubtitle') }}</p>
      </header>

      <dl class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="row in kitRows" :key="row.key" class="surface-card rounded-2xl border p-5">
          <span
            class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15"
          >
            <IconBase :name="row.icon" :size="20" />
          </span>
          <dt class="mt-4 text-xs text-muted">{{ t(`about.kit.${row.key}`) }}</dt>
          <dd class="mt-1 text-title-sm font-bold text-heading">{{ row.value }}</dd>
        </div>
      </dl>

      <div class="mt-6 flex flex-wrap items-center gap-3">
        <span
          v-for="sponsor in podcast.sponsors"
          :key="sponsor.id"
          class="surface-card inline-flex items-center gap-2 rounded-full border py-1.5 pr-3 pl-1.5 text-sm"
        >
          <img :src="pcImage(sponsor.logoSeed, 64, 64)" alt="" class="h-7 w-7 rounded-full object-cover" />
          <span class="font-medium text-body">{{ sponsor.name }}</span>
          <AdSlotPill :ad-slot="sponsor.slot" />
        </span>
      </div>

      <a
        :href="`mailto:${SHOW.email}`"
        class="mt-8 inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <IconBase name="mail" :size="16" />
        {{ t('about.kit.cta') }}
      </a>
    </section>

    <!-- ---- FAQ ---- -->
    <section class="border-t border-themed py-12">
      <div class="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <header class="text-center">
          <h2 class="text-title-sm font-bold text-heading">{{ t('about.faqTitle') }}</h2>
          <p class="mt-2 text-sm text-muted">{{ t('about.faqSubtitle') }}</p>
        </header>

        <div class="mt-8 space-y-3">
          <div v-for="key in FAQ_KEYS" :key="key" class="surface-card overflow-hidden rounded-xl border">
            <button
              type="button"
              :aria-expanded="open === key"
              class="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              @click="open = open === key ? null : key"
            >
              <span class="min-w-0 text-sm font-medium text-heading">{{ t(`about.faq.q${key}`) }}</span>
              <IconBase
                name="chevron-down"
                :size="18"
                :class-name="`shrink-0 text-muted transition-transform ${open === key ? 'rotate-180' : ''}`"
              />
            </button>
            <p v-if="open === key" class="border-t border-themed px-5 py-4 text-sm leading-relaxed text-muted">
              {{ t(`about.faq.a${key}`) }}
            </p>
          </div>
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
import { averageCompletion, publishedEpisodes, totalDownloads, totalUniqueListeners } from '@/data/query'
import { HOSTS, SHOW, pcImage } from '@/data/mock'
import { formatCompact, formatNumber, formatPercent } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import AdSlotPill from '@/components/pc/AdSlotPill.vue'

const FAQ_KEYS = ['1', '2', '3', '4', '5', '6']

const { t, locale } = useI18n()
usePageTitle(() => t('about.title'))

const podcast = usePodcastStore()
const open = ref<string | null>('1')

const published = computed(() => publishedEpisodes(podcast.episodes))

const kitRows = computed(() => [
  { key: 'downloads', value: formatCompact(totalDownloads(published.value), locale.value), icon: 'download' },
  {
    key: 'listeners',
    value: formatCompact(totalUniqueListeners(published.value), locale.value),
    icon: 'headphones',
  },
  { key: 'completion', value: formatPercent(averageCompletion(published.value), locale.value), icon: 'activity' },
  { key: 'episodes', value: formatNumber(published.value.length, locale.value), icon: 'mic' },
])
</script>
