<template>
  <AuthShell :title="t('auth.registerTitle')" :subtitle="t('auth.registerSubtitle')">
    <form class="space-y-4" @submit.prevent="handleSubmit">
      <div>
        <label class="mb-2 block text-sm font-medium text-heading" for="name">{{ t('auth.name') }}</label>
        <input id="name" v-model="name" required :class="control" />
      </div>
      <div>
        <label class="mb-2 block text-sm font-medium text-heading" for="show">{{ t('auth.showName') }}</label>
        <input id="show" v-model="showName" :class="control" />
      </div>
      <div>
        <label class="mb-2 block text-sm font-medium text-heading" for="remail">{{ t('auth.email') }}</label>
        <input id="remail" v-model="email" type="email" required :class="control" />
      </div>
      <div>
        <label class="mb-2 block text-sm font-medium text-heading" for="rpassword">{{ t('auth.password') }}</label>
        <input id="rpassword" v-model="password" type="password" required :class="control" />
      </div>

      <label class="flex items-start gap-2 text-sm text-body">
        <input
          v-model="accepted"
          type="checkbox"
          required
          class="mt-0.5 h-4 w-4 rounded border-themed accent-brand-500"
        />
        <span class="min-w-0">{{ t('auth.terms') }}</span>
      </label>

      <button
        type="submit"
        :disabled="loading"
        class="focus-ring flex h-11 w-full items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60"
      >
        {{ t('auth.registerCta') }}
      </button>
    </form>

    <template #footer>
      {{ t('auth.hasAccount') }}
      <RouterLink to="/login" class="font-medium text-brand-500 hover:text-brand-600">
        {{ t('auth.loginLink') }}
      </RouterLink>
    </template>
  </AuthShell>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import AuthShell from '@/components/layout/AuthShell.vue'

const { t } = useI18n()
usePageTitle(() => t('auth.registerTitle'))

const name = ref('')
const showName = ref('')
const email = ref('')
const password = ref('')
const accepted = ref(false)
const loading = ref(false)

const auth = useAuthStore()
const ui = useUiStore()
const router = useRouter()

const control =
  'h-11 w-full rounded-lg border border-themed bg-gray-50 px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900'

async function handleSubmit() {
  loading.value = true
  const ok = await auth.register(name.value, email.value, password.value)
  loading.value = false
  if (!ok) return
  ui.notifySuccess(t('auth.registerSuccess'))
  router.push('/app')
}
</script>
