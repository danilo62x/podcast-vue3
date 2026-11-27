<template>
  <div class="space-y-4">
    <template v-for="(block, i) in blocks" :key="i">
      <h3 v-if="block.type === 'heading'" class="pt-2 text-lg font-semibold text-heading">
        {{ block.text }}
      </h3>

      <ul v-else-if="block.type === 'list'" class="space-y-2">
        <li v-for="(item, j) in block.items ?? []" :key="j" class="flex gap-2.5 text-sm text-body">
          <IconBase name="check" :size="16" class-name="mt-0.5 shrink-0 text-brand-500" />
          <span class="min-w-0">{{ item }}</span>
        </li>
      </ul>

      <blockquote
        v-else-if="block.type === 'quote'"
        class="border-l-4 border-brand-500 bg-brand-50/50 py-3 pl-4 text-sm italic text-body dark:bg-brand-500/10"
      >
        {{ block.text }}
      </blockquote>

      <a
        v-else-if="block.type === 'link'"
        :href="block.href"
        target="_blank"
        rel="noreferrer noopener"
        class="inline-flex max-w-full items-center gap-2 rounded-lg border border-themed px-3 py-2 text-sm font-medium text-brand-600 transition hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/10"
      >
        <IconBase name="external-link" :size="15" class-name="shrink-0" />
        <span class="truncate">{{ block.label ?? block.href }}</span>
      </a>

      <p v-else class="text-sm leading-relaxed text-body">{{ block.text }}</p>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { Block } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'

/** Descrição do episódio em blocos — notas do programa e links citados. */
defineProps<{ blocks: Block[] }>()
</script>
