<template>
  <div class="space-y-3">
    <div v-for="(block, i) in blocks" :key="i" class="surface-card rounded-xl border p-3">
      <div class="mb-2 flex items-center justify-between gap-2">
        <span class="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
          <IconBase :name="TYPE_ICON[block.type]" :size="14" />
          {{ t(`editor.notes.blocks.${block.type}`) }}
        </span>
        <div class="flex items-center gap-1">
          <button
            type="button"
            :disabled="i === 0"
            :aria-label="t('editor.notes.moveUp')"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-heading disabled:opacity-30"
            @click="move(i, -1)"
          >
            <IconBase name="arrow-up" :size="14" />
          </button>
          <button
            type="button"
            :disabled="i === blocks.length - 1"
            :aria-label="t('editor.notes.moveDown')"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-heading disabled:opacity-30"
            @click="move(i, 1)"
          >
            <IconBase name="arrow-down" :size="14" />
          </button>
          <button
            type="button"
            :aria-label="t('common.remove')"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
            @click="remove(i)"
          >
            <IconBase name="trash" :size="14" />
          </button>
        </div>
      </div>

      <div v-if="block.type === 'list'" class="space-y-2">
        <div v-for="(item, j) in block.items ?? []" :key="j" class="flex items-center gap-2">
          <input
            :value="item"
            :placeholder="t('editor.notes.itemPlaceholder')"
            :class="control"
            @input="
              patch(i, {
                items: (block.items ?? []).map((it, k) =>
                  k === j ? ($event.target as HTMLInputElement).value : it
                ),
              })
            "
          />
          <button
            type="button"
            :aria-label="t('common.remove')"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
            @click="patch(i, { items: (block.items ?? []).filter((_, k) => k !== j) })"
          >
            <IconBase name="minus" :size="14" />
          </button>
        </div>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-700"
          @click="patch(i, { items: [...(block.items ?? []), ''] })"
        >
          <IconBase name="plus" :size="13" />
          {{ t('editor.notes.addItem') }}
        </button>
      </div>

      <div v-else-if="block.type === 'link'" class="grid gap-2 sm:grid-cols-2">
        <input
          :value="block.label ?? ''"
          :placeholder="t('editor.notes.linkLabel')"
          :class="control"
          @input="patch(i, { label: ($event.target as HTMLInputElement).value })"
        />
        <input
          :value="block.href ?? ''"
          placeholder="https://"
          :class="control"
          @input="patch(i, { href: ($event.target as HTMLInputElement).value })"
        />
      </div>

      <textarea
        v-else
        :value="block.text ?? ''"
        :rows="block.type === 'heading' ? 1 : 3"
        :placeholder="t(`editor.notes.placeholders.${block.type}`)"
        :class="control"
        @input="patch(i, { text: ($event.target as HTMLTextAreaElement).value })"
      />
    </div>

    <div class="flex flex-wrap gap-2">
      <button
        v-for="type in TYPES"
        :key="type"
        type="button"
        class="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg border border-dashed border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="add(type)"
      >
        <IconBase name="plus" :size="13" />
        {{ t(`editor.notes.blocks.${type}`) }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Block, BlockType } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'

/** Editor das notas do episódio em blocos — parágrafo, título, lista, citação e link. */
const props = defineProps<{
  blocks: Block[]
  onChange: (blocks: Block[]) => void
}>()

const { t } = useI18n()

const TYPES: BlockType[] = ['paragraph', 'heading', 'list', 'quote', 'link']

const TYPE_ICON: Record<BlockType, string> = {
  paragraph: 'file-text',
  heading: 'tag',
  list: 'list',
  quote: 'message-circle',
  link: 'link',
}

const control = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body'

function emptyBlock(type: BlockType): Block {
  if (type === 'list') return { type, items: [''] }
  if (type === 'link') return { type, href: 'https://', label: '' }
  return { type, text: '' }
}

function patch(index: number, next: Partial<Block>) {
  props.onChange(props.blocks.map((b, i) => (i === index ? { ...b, ...next } : b)))
}

function move(index: number, delta: number) {
  const target = index + delta
  if (target < 0 || target >= props.blocks.length) return
  const next = [...props.blocks]
  const [row] = next.splice(index, 1)
  next.splice(target, 0, row)
  props.onChange(next)
}

function remove(index: number) {
  props.onChange(props.blocks.filter((_, i) => i !== index))
}

function add(type: BlockType) {
  props.onChange([...props.blocks, emptyBlock(type)])
}
</script>
