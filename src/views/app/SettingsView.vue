<template>
  <div>
    <PageHeader :title="t('settings.title')" :subtitle="t('settings.subtitle')" />

    <div class="surface-card rounded-2xl border p-5">
      <Tabs v-model="tab" :tabs="tabs">
        <!-- ---- Perfil ---- -->
        <div v-if="tab === 0" class="max-w-xl space-y-4">
          <p class="text-sm font-medium text-heading">{{ t('settings.profile.title') }}</p>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading" for="pf-name">
              {{ t('settings.profile.name') }}
            </label>
            <input id="pf-name" v-model="profile.name" :class="control" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading" for="pf-email">
              {{ t('settings.profile.email') }}
            </label>
            <input id="pf-email" v-model="profile.email" type="email" :class="control" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading" for="pf-role">
              {{ t('settings.profile.role') }}
            </label>
            <input id="pf-role" v-model="profile.role" :class="control" />
          </div>
          <button
            type="button"
            class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="saveProfile"
          >
            <IconBase name="save" :size="15" />
            {{ t('common.save') }}
          </button>
        </div>

        <!-- ---- Programa ---- -->
        <div v-else-if="tab === 1" class="grid gap-6 lg:grid-cols-[1fr_240px]">
          <div class="min-w-0 space-y-4">
            <p class="text-sm font-medium text-heading">{{ t('settings.show.title') }}</p>
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading" for="sh-name">
                  {{ t('settings.show.name') }}
                </label>
                <input id="sh-name" v-model="show.name" :class="control" />
              </div>
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading" for="sh-cat">
                  {{ t('settings.show.category') }}
                </label>
                <input id="sh-cat" v-model="show.category" :class="control" />
              </div>
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading" for="sh-tag">
                {{ t('settings.show.tagline') }}
              </label>
              <input id="sh-tag" v-model="show.tagline" :class="control" />
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading" for="sh-lang">
                  {{ t('settings.show.language') }}
                </label>
                <select id="sh-lang" v-model="show.language" :class="control">
                  <option v-for="l in LANGUAGES" :key="l.code" :value="l.code">{{ l.label }}</option>
                </select>
              </div>
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading" for="sh-email">
                  {{ t('settings.show.email') }}
                </label>
                <input id="sh-email" v-model="show.email" type="email" :class="control" />
              </div>
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading" for="sh-cover">
                {{ t('settings.show.cover') }}
              </label>
              <input id="sh-cover" v-model="show.coverSeed" :class="control" />
            </div>

            <div class="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
              <div class="min-w-0">
                <p class="text-sm font-medium text-heading">{{ t('settings.show.explicit') }}</p>
                <p class="mt-0.5 text-xs text-muted">{{ t('settings.show.explicitHint') }}</p>
              </div>
              <SwitchToggle v-model="show.explicit" />
            </div>

            <button
              type="button"
              class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
              @click="ui.notifySuccess(t('settings.show.saved'))"
            >
              <IconBase name="save" :size="15" />
              {{ t('common.save') }}
            </button>
          </div>

          <div class="min-w-0">
            <img
              :src="pcImage(show.coverSeed || 'capa-programa-onda', 480, 480)"
              :alt="show.name"
              class="aspect-square w-full rounded-2xl object-cover"
            />
          </div>
        </div>

        <!-- ---- Monetização ---- -->
        <div v-else-if="tab === 2" class="max-w-2xl space-y-4">
          <p class="text-sm font-medium text-heading">{{ t('settings.monetization.title') }}</p>

          <div
            v-for="key in MONEY_KEYS"
            :key="key"
            class="flex items-start justify-between gap-4 rounded-xl border border-themed p-4"
          >
            <div class="min-w-0">
              <p class="text-sm font-medium text-heading">{{ t(`settings.monetization.${key}`) }}</p>
              <p class="mt-0.5 text-xs text-muted">{{ t(`settings.monetization.${key}Desc`) }}</p>
            </div>
            <SwitchToggle :model-value="money[key]" @update:model-value="setMoney(key, $event)" />
          </div>

          <div class="rounded-xl border border-themed p-4">
            <label class="block text-sm font-medium text-heading" for="mn-cpm">
              {{ t('settings.monetization.cpmFloor') }}
            </label>
            <div class="mt-3 flex items-center gap-3">
              <input
                id="mn-cpm"
                v-model.number="money.cpmFloor"
                type="range"
                :min="0"
                :max="150"
                :step="5"
                class="h-1 min-w-0 flex-1 cursor-pointer"
              />
              <span class="w-24 shrink-0 text-right text-sm font-semibold text-heading">
                {{ formatCurrency(money.cpmFloor, locale) }}
              </span>
            </div>
          </div>

          <div class="rounded-xl border border-themed p-4">
            <p class="text-xs text-muted">{{ t('settings.monetization.estimated') }}</p>
            <p class="mt-1 text-title-sm font-bold text-success-600">
              {{ formatCurrency(totalSponsorRevenue(podcast.sponsors) / 12, locale) }}
            </p>
          </div>
        </div>

        <!-- ---- Aparência ---- -->
        <div v-else class="max-w-2xl space-y-4">
          <div class="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
            <div class="min-w-0">
              <p class="text-sm font-medium text-heading">{{ t('settings.appearance.dark') }}</p>
              <p class="mt-0.5 text-xs text-muted">{{ t('settings.appearance.darkDesc') }}</p>
            </div>
            <SwitchToggle :model-value="ui.darkMode" @update:model-value="setDark" />
          </div>

          <div class="rounded-xl border border-themed p-4">
            <label class="block text-sm font-medium text-heading" for="ap-lang">
              {{ t('settings.appearance.language') }}
            </label>
            <select
              id="ap-lang"
              :value="locale"
              :class="`${control} mt-2`"
              @change="setLanguage(($event.target as HTMLSelectElement).value as LanguageCode)"
            >
              <option v-for="l in LANGUAGES" :key="l.code" :value="l.code">{{ l.flag }} {{ l.label }}</option>
            </select>
            <p class="mt-2 text-xs text-muted">{{ t('settings.appearance.languageHint') }}</p>
          </div>

          <div class="rounded-xl border border-dashed border-themed p-4">
            <p class="text-sm font-medium text-heading">{{ t('settings.reset.title') }}</p>
            <p class="mt-0.5 text-xs text-muted">{{ t('settings.reset.desc') }}</p>
            <button
              type="button"
              class="mt-3 inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              @click="resetData"
            >
              <IconBase name="refresh-cw" :size="15" />
              {{ t('settings.reset.action') }}
            </button>
          </div>
        </div>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { usePodcastStore } from '@/stores/podcast'
import { totalSponsorRevenue } from '@/data/query'
import { SHOW, pcImage } from '@/data/mock'
import { formatCurrency } from '@/lib/format'
import { LANGUAGES, setLanguage, type LanguageCode } from '@/i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs from '@/components/ui/Tabs.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import IconBase from '@/components/ui/IconBase.vue'

type MoneyKey = 'ads' | 'dynamic' | 'supporters'
const MONEY_KEYS: MoneyKey[] = ['ads', 'dynamic', 'supporters']

const control = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body'

const { t, locale } = useI18n()
usePageTitle(() => t('settings.title'))

const auth = useAuthStore()
const ui = useUiStore()
const podcast = usePodcastStore()

const tab = ref(0)

const tabs = computed(() => [
  { label: t('settings.tabs.profile'), icon: 'user' },
  { label: t('settings.tabs.show'), icon: 'radio' },
  { label: t('settings.tabs.monetization'), icon: 'dollar' },
  { label: t('settings.tabs.appearance'), icon: 'sparkles' },
])

const profile = reactive({
  name: auth.user?.name ?? '',
  email: auth.user?.email ?? '',
  role: auth.user?.role ?? '',
})

const show = reactive({
  name: SHOW.name,
  tagline: SHOW.tagline,
  category: SHOW.category,
  language: SHOW.language,
  email: SHOW.email,
  coverSeed: SHOW.coverSeed,
  explicit: SHOW.explicit,
})

const money = reactive<{ ads: boolean; dynamic: boolean; supporters: boolean; cpmFloor: number }>({
  ads: true,
  dynamic: false,
  supporters: true,
  cpmFloor: 35,
})

function saveProfile() {
  auth.updateProfile({ ...profile })
  ui.notifySuccess(t('settings.profile.saved'))
}

function setMoney(key: MoneyKey, value: boolean) {
  money[key] = value
  ui.notifySuccess(t('settings.saved'))
}

function setDark(value: boolean) {
  ui.setDarkMode(value)
  ui.notifySuccess(t('settings.saved'))
}

function resetData() {
  podcast.reset()
  ui.notifySuccess(t('settings.reset.done'))
}
</script>
