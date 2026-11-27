<template>
  <div class="surface-card overflow-hidden rounded-xl border">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-themed px-4 py-3">
      <div class="min-w-0">
        <p class="text-sm font-semibold text-heading">{{ t('distribution.xmlTitle') }}</p>
        <p class="truncate text-xs text-muted">{{ t('distribution.xmlHint', { count: itemCount }) }}</p>
      </div>
      <div class="flex shrink-0 items-center gap-2">
        <button
          type="button"
          class="focus-ring inline-flex h-9 items-center gap-2 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="expanded = !expanded"
        >
          <IconBase :name="expanded ? 'chevron-up' : 'chevron-down'" :size="14" />
          {{ expanded ? t('distribution.showLess') : t('distribution.showAll') }}
        </button>
        <button
          type="button"
          class="focus-ring inline-flex h-9 items-center gap-2 rounded-lg bg-brand-500 px-3 text-xs font-medium text-white transition hover:bg-brand-600"
          @click="copy"
        >
          <IconBase name="copy" :size="14" />
          {{ t('distribution.copy') }}
        </button>
      </div>
    </div>

    <div class="overflow-auto bg-gray-50 dark:bg-gray-900/60" :style="{ maxHeight: `${height}px` }">
      <pre class="min-w-max p-4 font-mono text-[11px] leading-relaxed"><code
        v-for="(line, i) in lines"
        :key="i"
        class="block whitespace-pre"
      ><span
          v-for="(token, j) in highlightXmlLine(line)"
          :key="j"
          :class="TOKEN_CLASS[token.kind]"
        >{{ token.value }}</span>{{ line.length === 0 ? ' ' : '' }}</code></pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { buildRssXml, highlightXmlLine } from '@/data/query'
import { useUiStore } from '@/stores/ui'
import type { Episode } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'

/** Prévia do XML gerado dos episódios publicados, com botão de copiar. */
const props = withDefaults(
  defineProps<{
    episodes: Episode[]
    /** Quantos episódios entram na prévia (o feed real leva todos). */
    limit?: number
    height?: number
  }>(),
  { limit: 4, height: 420 }
)

const TOKEN_CLASS: Record<string, string> = {
  decl: 'text-gray-400',
  tag: 'text-brand-600 dark:text-brand-400',
  attr: 'text-warning-600 dark:text-warning-500',
  text: 'text-body',
}

const { t } = useI18n()
const ui = useUiStore()
const expanded = ref(false)

const fullXml = computed(() => buildRssXml(props.episodes))
const previewXml = computed(() => buildRssXml(props.episodes, props.limit))
const shown = computed(() => (expanded.value ? fullXml.value : previewXml.value))
const lines = computed(() => shown.value.split('\n'))
const itemCount = computed(() => (shown.value.match(/<item>/g) ?? []).length)

async function copy() {
  try {
    await navigator.clipboard.writeText(fullXml.value)
    ui.notifySuccess(t('distribution.copied'))
  } catch {
    ui.notifyError(t('distribution.copyFailed'))
  }
}
</script>
