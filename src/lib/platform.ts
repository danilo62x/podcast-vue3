import type { PlatformName } from '@/data/types'

/**
 * Ícone e cor de cada plataforma. No React estas tabelas moram no
 * `PlatformBars.tsx`; num SFC não dá para exportar constantes do
 * `<script setup>`, então elas ficam aqui e são importadas por
 * `PlatformBars.vue`, `PublicFooter.vue`, `HomeView.vue` e `DistributionView.vue`.
 */
export const PLATFORM_ICON: Record<PlatformName, string> = {
  Spotify: 'spotify',
  Apple: 'apple',
  Google: 'globe',
  YouTube: 'youtube',
  Site: 'rss',
}

export const PLATFORM_COLOR: Record<PlatformName, string> = {
  Spotify: 'bg-success-500',
  Apple: 'bg-gray-500',
  Google: 'bg-blue-light-500',
  YouTube: 'bg-error-500',
  Site: 'bg-brand-500',
}
