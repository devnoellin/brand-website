import { createRouter, createWebHistory } from 'vue-router'

const HASH_SCROLL_OFFSET_PX = 80
const CHUNK_RELOAD_KEY = 'monterra:chunk-reload'

function readChunkReloadPath(): string | null {
  try {
    return window.sessionStorage.getItem(CHUNK_RELOAD_KEY)
  } catch {
    return null
  }
}

function writeChunkReloadPath(fullPath: string): void {
  try {
    window.sessionStorage.setItem(CHUNK_RELOAD_KEY, fullPath)
  } catch {
    // 忽略隱私模式儲存限制
  }
}

function clearChunkReloadPath(): void {
  try {
    window.sessionStorage.removeItem(CHUNK_RELOAD_KEY)
  } catch {
    // 忽略隱私模式儲存限制
  }
}

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      meta: { headerTheme: 'light' },
      component: () => import('@/modules/home/overview/HomeView.vue'),
    },
    {
      path: '/stays',
      name: 'stays',
      meta: { headerTheme: 'light' },
      component: () => import('@/modules/stays/list/StaysListView.vue'),
    },
    {
      path: '/stays/:slug',
      name: 'stay-detail',
      meta: { headerTheme: 'light' },
      component: () => import('@/modules/stays/detail/StayDetailView.vue'),
    },
    {
      path: '/expeditions',
      name: 'expeditions',
      meta: { headerTheme: 'dark' },
      component: () => import('@/modules/expeditions/ExpeditionsView.vue'),
    },
    {
      path: '/journal',
      name: 'journal',
      meta: { headerTheme: 'light' },
      component: () => import('@/modules/journal/list/JournalListView.vue'),
    },
    {
      path: '/journal/:slug',
      name: 'journal-detail',
      meta: { headerTheme: 'light' },
      component: () => import('@/modules/journal/detail/JournalDetailView.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth', top: HASH_SCROLL_OFFSET_PX }
    }
    if (to.path === from.path) {
      return false
    }

    return { top: 0 }
  },
})

router.onError((error, to) => {
  const message = error instanceof Error ? error.message : String(error)
  const isChunkFailure =
    message.includes('Failed to fetch dynamically imported module') ||
    message.includes('Importing a module script failed') ||
    message.includes('error loading dynamically imported module')

  if (!isChunkFailure) {
    return
  }

  const lastReloadPath = readChunkReloadPath()

  if (lastReloadPath === to.fullPath) {
    return
  }

  writeChunkReloadPath(to.fullPath)
  window.location.assign(to.fullPath)
})

router.afterEach(() => {
  clearChunkReloadPath()
})
