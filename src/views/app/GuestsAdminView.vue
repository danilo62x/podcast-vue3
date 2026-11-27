<template>
  <div>
    <PageHeader :title="t('guestsAdmin.title')" :subtitle="t('guestsAdmin.subtitle')">
      <template #action>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="openNew"
        >
          <IconBase name="plus" :size="16" />
          {{ t('guestsAdmin.new') }}
        </button>
      </template>
    </PageHeader>

    <FilterBar v-model:search="term" :search-placeholder="t('guestsAdmin.searchPlaceholder')" />

    <div v-if="rows.length === 0" class="surface-card rounded-2xl border">
      <EmptyState icon="users" :title="t('guestsAdmin.emptyTitle')" :description="t('guestsAdmin.emptyDesc')">
        <template #action>
          <button
            type="button"
            class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="openNew"
          >
            <IconBase name="plus" :size="16" />
            {{ t('guestsAdmin.new') }}
          </button>
        </template>
      </EmptyState>
    </div>

    <div v-else class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      <article v-for="guest in rows" :key="guest.id" class="surface-card flex flex-col rounded-2xl border p-5">
        <div class="flex items-start gap-4">
          <img :src="guest.avatar" :alt="guest.name" class="h-14 w-14 shrink-0 rounded-full object-cover" />
          <div class="min-w-0 flex-1">
            <h3 class="truncate text-base font-semibold text-heading">{{ guest.name }}</h3>
            <p class="truncate text-sm text-brand-600 dark:text-brand-400">{{ guest.role }}</p>
          </div>
        </div>

        <p class="mt-3 line-clamp-3 flex-1 text-sm text-muted">{{ guest.bio }}</p>

        <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
          <span class="inline-flex items-center gap-1.5">
            <IconBase name="mic" :size="13" />
            {{ t('guestsAdmin.episodes') }}: {{ episodesOfGuest(podcast.episodes, guest.id).length }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <IconBase name="link" :size="13" />
            {{ guest.links.length }}
          </span>
        </div>

        <div class="mt-4 flex items-center gap-2 border-t border-themed pt-4">
          <button
            type="button"
            class="inline-flex h-9 items-center gap-2 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="openEdit(guest)"
          >
            <IconBase name="edit" :size="14" />
            {{ t('common.edit') }}
          </button>
          <RouterLink
            :to="`/convidado/${guest.slug}`"
            class="inline-flex h-9 items-center gap-2 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="external-link" :size="14" />
            {{ t('guestsAdmin.viewPublic') }}
          </RouterLink>
          <button
            type="button"
            :aria-label="t('common.remove')"
            class="ml-auto flex h-9 w-9 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
            @click="removing = guest"
          >
            <IconBase name="trash" :size="15" />
          </button>
        </div>
      </article>
    </div>

    <!-- ---- Formulário ---- -->
    <ModalBase
      :open="creating || editing !== null"
      size="lg"
      :title="editing ? t('guestsAdmin.editTitle') : t('guestsAdmin.newTitle')"
      :subtitle="t('guestsAdmin.subtitle')"
      @close="closeForm"
    >
      <form class="space-y-4" @submit="onSubmit">
        <div class="grid gap-4 sm:grid-cols-2">
          <FormField name="name" :label="t('guestsAdmin.form.name')" />
          <FormField name="role" :label="t('guestsAdmin.form.role')" />
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <FormField name="slug" :label="t('guestsAdmin.form.slug')" :hint="t('common.optional')" />
          <FormField
            name="avatarSeed"
            :label="t('guestsAdmin.form.avatar')"
            :hint="t('guestsAdmin.form.avatarHint')"
          />
        </div>
        <FormField name="bio" as="textarea" :label="t('guestsAdmin.form.bio')" :rows="4" />

        <div>
          <p class="mb-2 text-sm font-medium text-heading">{{ t('guestsAdmin.form.links') }}</p>
          <div class="space-y-2">
            <div v-for="(link, i) in links" :key="i" class="flex flex-col gap-2 sm:flex-row">
              <input
                v-model="link.label"
                :placeholder="t('guestsAdmin.form.linkLabel')"
                class="focus-ring min-w-0 flex-1 rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
              />
              <input
                v-model="link.href"
                :placeholder="t('guestsAdmin.form.linkHref')"
                class="focus-ring min-w-0 flex-1 rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
              />
              <button
                type="button"
                :aria-label="t('common.remove')"
                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
                @click="links = links.filter((_, j) => j !== i)"
              >
                <IconBase name="minus" :size="15" />
              </button>
            </div>
          </div>
          <button
            type="button"
            class="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-700"
            @click="links = [...links, { label: '', href: 'https://' }]"
          >
            <IconBase name="plus" :size="13" />
            {{ t('guestsAdmin.form.addLink') }}
          </button>
        </div>

        <div class="flex items-center justify-end gap-2 border-t border-themed pt-4">
          <button
            type="button"
            class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="closeForm"
          >
            {{ t('common.cancel') }}
          </button>
          <button
            type="submit"
            class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            {{ t('common.save') }}
          </button>
        </div>
      </form>
    </ModalBase>

    <!-- ---- Remover ---- -->
    <ModalBase
      :open="removing !== null"
      :title="t('guestsAdmin.confirmRemove')"
      :subtitle="removing?.name"
      @close="removing = null"
    >
      <p class="text-sm text-muted">{{ t('guestsAdmin.confirmRemoveDesc') }}</p>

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
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as Yup from 'yup'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { useUiStore } from '@/stores/ui'
import { episodesOfGuest, slugify } from '@/data/query'
import { pcAvatar } from '@/data/mock'
import type { Guest } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FormField from '@/components/ui/FormField.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'

interface FormValues {
  name: string
  slug: string
  role: string
  bio: string
  avatarSeed: string
}

const { t } = useI18n()
usePageTitle(() => t('guestsAdmin.title'))

const podcast = usePodcastStore()
const ui = useUiStore()

const term = ref('')
const editing = ref<Guest | null>(null)
const creating = ref(false)
const removing = ref<Guest | null>(null)
const links = ref<{ label: string; href: string }[]>([])

const rows = computed(() => {
  const q = term.value.trim().toLowerCase()
  if (!q) return podcast.guests
  return podcast.guests.filter((g) => `${g.name} ${g.role} ${g.bio}`.toLowerCase().includes(q))
})

const schema = computed(() =>
  toTypedSchema(
    Yup.object({
      name: Yup.string().required(t('validation.required')),
      slug: Yup.string(),
      role: Yup.string().required(t('validation.required')),
      bio: Yup.string().min(20, t('validation.min', { count: 20 })).required(t('validation.required')),
      avatarSeed: Yup.string(),
    })
  )
)

const emptyValues: FormValues = { name: '', slug: '', role: '', bio: '', avatarSeed: '' }

const { handleSubmit, resetForm } = useForm<FormValues>({
  validationSchema: schema,
  initialValues: { ...emptyValues },
})

function openNew() {
  editing.value = null
  links.value = [{ label: '', href: 'https://' }]
  resetForm({ values: { ...emptyValues } })
  creating.value = true
}

function openEdit(guest: Guest) {
  creating.value = false
  links.value = guest.links.map((l) => ({ ...l }))
  resetForm({
    values: {
      name: guest.name,
      slug: guest.slug,
      role: guest.role,
      bio: guest.bio,
      avatarSeed: guest.slug,
    },
  })
  editing.value = guest
}

function closeForm() {
  editing.value = null
  creating.value = false
}

const onSubmit = handleSubmit((values) => {
  const cleanLinks = links.value.filter((l) => l.label.trim() && l.href.trim())
  const slug = values.slug || slugify(values.name)
  const avatar = pcAvatar(values.avatarSeed || slug)
  if (editing.value) {
    podcast.updateGuest(editing.value.id, { ...values, slug, avatar, links: cleanLinks })
    ui.notifySuccess(t('guestsAdmin.updated'))
  } else {
    podcast.addGuest({
      name: values.name,
      slug,
      role: values.role,
      bio: values.bio,
      avatar,
      links: cleanLinks,
    })
    ui.notifySuccess(t('guestsAdmin.created'))
  }
  closeForm()
})

function confirmRemove() {
  if (removing.value) podcast.removeGuest(removing.value.id)
  ui.notifySuccess(t('guestsAdmin.removed'))
  removing.value = null
}
</script>
