import { watch } from 'vue'
import type { RouteLocationNormalizedLoaded } from 'vue-router'
import { useJournalDetailStore } from './useJournalDetailStore'

/**
 * 協調旅誌詳情路由 slug 同步。
 */
export function useJournalDetailAction() {
  const journalDetailStore = useJournalDetailStore()

  function syncActiveSlug(slug: string): void {
    journalDetailStore.activeSlug = slug
  }

  function bindRouteSlugSync(route: RouteLocationNormalizedLoaded): void {
    watch(
      () => route.params.slug,
      (slug) => {
        syncActiveSlug(typeof slug === 'string' ? slug : '')
      },
      { immediate: true }
    )
  }

  return {
    syncActiveSlug,
    bindRouteSlugSync,
  }
}
