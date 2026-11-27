<template>
  <Badge color="error" icon="alert-triangle">{{ t('episode.explicit') }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'

const { t } = useI18n()
</script>
