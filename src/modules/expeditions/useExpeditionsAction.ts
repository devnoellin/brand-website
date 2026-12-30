import { useInquiryAction } from '@/modules/inquiry/useInquiryAction'
import { useExpeditionsStore } from './useExpeditionsStore'

export function useExpeditionsAction() {
  const expeditionsStore = useExpeditionsStore()
  const inquiryAction = useInquiryAction()

  function selectRouteIndex(index: number): void {
    expeditionsStore.activeRouteIndex = index
  }

  function bookRoute(title: string): void {
    inquiryAction.openInquiry(title)
  }

  return {
    selectRouteIndex,
    bookRoute,
  }
}
