import { SANCTUARY_LANDMARKS } from '@/core/data/locationCatalog'
import { useInquiryAction } from '@/modules/inquiry/useInquiryAction'
import { useLocationStore } from './useLocationStore'

/**
 * 協調秘境地標座標切換、輪播步進與預約諮詢抽屜開啟。
 */
export function useLocationAction() {
  const locationStore = useLocationStore()
  const inquiryAction = useInquiryAction()

  function selectLandmark(index: number): void {
    locationStore.activeIndex = index
  }

  function stepLandmark(delta: number): void {
    const total = SANCTUARY_LANDMARKS.length

    locationStore.activeIndex = (locationStore.activeIndex + delta + total) % total
  }

  function openInquiry(subject = ''): void {
    inquiryAction.openInquiry(subject)
  }

  return {
    selectLandmark,
    stepLandmark,
    openInquiry,
  }
}
