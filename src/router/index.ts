import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Página do programa (site público)
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/public/HomeView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/episodios',
      name: 'episodes',
      component: () => import('@/views/public/EpisodesView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/episodio/:slug',
      name: 'episode',
      component: () => import('@/views/public/EpisodeView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/convidado/:slug',
      name: 'guest',
      component: () => import('@/views/public/GuestView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/sobre',
      name: 'about',
      component: () => import('@/views/public/AboutView.vue'),
      meta: { layout: 'public' },
    },

    // Autenticação (layout em branco)
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/public/LoginView.vue'),
      meta: { layout: 'blank' },
    },
    {
      path: '/registro',
      name: 'register',
      component: () => import('@/views/public/RegisterView.vue'),
      meta: { layout: 'blank' },
    },

    // Estúdio (guardado, layout com sidebar)
    {
      path: '/app',
      name: 'dashboard',
      component: () => import('@/views/app/DashboardView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/episodios',
      name: 'episodes-admin',
      component: () => import('@/views/app/EpisodesAdminView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/episodios/:id',
      name: 'episode-editor',
      component: () => import('@/views/app/EpisodeEditorView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/audiencia',
      name: 'audience',
      component: () => import('@/views/app/AudienceView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/convidados',
      name: 'guests-admin',
      component: () => import('@/views/app/GuestsAdminView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/distribuicao',
      name: 'distribution',
      component: () => import('@/views/app/DistributionView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/configuracoes',
      name: 'settings',
      component: () => import('@/views/app/SettingsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },

    // 404 (layout em branco)
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/app/NotFoundView.vue'),
      meta: { layout: 'blank' },
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

// Equivalente ao `RequireAuth` do React — manda para o login com `?redirect=`.
router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
