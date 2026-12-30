import { watch } from 'vue'
import type { RouteLocationNormalizedLoaded } from 'vue-router'
import { useInquiryAction } from '@/modules/inquiry/useInquiryAction'
import { useStaysDetailStore } from './useStaysDetailStore'

/**
 * 協調山屋獨立鑑賞頁路由 slug 同步、畫廊縮圖切換與預約諮詢動作。
 */
export function useStaysDetailAction() {
  const staysDetailStore = useStaysDetailStore()
  const inquiryAction = useInquiryAction()

  function syncActiveSlug(slug: string): void {
    staysDetailStore.activeSlug = slug
    staysDetailStore.selectedImageIndex = 0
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

  function selectImageIndex(index: number): void {
    staysDetailStore.selectedImageIndex = index
  }

  function inquireStay(title: string): void {
    inquiryAction.openInquiry(title)
  }

  return {
    syncActiveSlug,
    bindRouteSlugSync,
    selectImageIndex,
    inquireStay,
  }
}
