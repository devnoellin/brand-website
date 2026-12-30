import { onMounted, type Ref } from 'vue'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLenisState } from '@/core/motion/useLenisScroll'
import { useScrollChoreography } from '@/core/motion/useScrollChoreography'

/**
 * 首頁捲動編排與首幀 ScrollTrigger / Header 明暗主題同步。
 */
export function useHomeLifecycle(homeRootRef: Ref<HTMLElement | null>): void {
  const { detectHeaderSurface } = useLenisState()

  useScrollChoreography(homeRootRef)

  onMounted(() => {
    requestAnimationFrame(() => {
      ScrollTrigger.refresh()
      detectHeaderSurface()
    })
  })
}
