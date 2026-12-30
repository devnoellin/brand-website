import { computed, onMounted, ref, type Ref } from 'vue'
import gsap from 'gsap'
import { PRELOADER_BARS } from '@/core/data/layoutVisualData'
import { useExperienceStore } from '@/core/motion/usePageTransition'
import { lockSmoothScroll } from '@/core/motion/useLenisScroll'

const SESSION_FLAG = 'monterra_intro_seen'
const COUNTER_DURATION_SEC = 1.05
const CURTAIN_REVEAL_DURATION_SEC = 0.95
const PERCENT_PAD_WIDTH = 3

function readIntroSeenFlag(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_FLAG) === '1'
  } catch {
    return false
  }
}

function persistIntroSeenFlag(): void {
  try {
    window.sessionStorage.setItem(SESSION_FLAG, '1')
  } catch {
    // 忽略隱私模式儲存限制
  }
}

export function usePreloaderSequence(containerRef: Ref<HTMLElement | null>) {
  const experienceStore = useExperienceStore()
  const progressPercent = ref(0)

  const isPreloaderVisible = computed(() => experienceStore.isPreloaderVisible)
  const formattedProgress = computed(() =>
    String(progressPercent.value).padStart(PERCENT_PAD_WIDTH, '0')
  )

  onMounted(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hasSeenIntro = readIntroSeenFlag()

    if (prefersReducedMotion || hasSeenIntro) {
      experienceStore.finishPreloader()

      return
    }

    lockSmoothScroll()

    const counterState = { value: 0 }
    const tl = gsap.timeline({
      onComplete: () => {
        persistIntroSeenFlag()
        experienceStore.finishPreloader()
      },
    })

    tl.to(counterState, {
      value: 100,
      duration: COUNTER_DURATION_SEC,
      ease: 'power2.inOut',
      onUpdate: () => {
        progressPercent.value = Math.round(counterState.value)
      },
    })

    if (containerRef.value) {
      tl.to(
        containerRef.value,
        {
          '--mask-y': '100%',
          duration: CURTAIN_REVEAL_DURATION_SEC,
          ease: 'power4.inOut',
        },
        '+=0.15'
      )
    }
  })

  return {
    isPreloaderVisible,
    progressPercent,
    formattedProgress,
    preloaderBars: PRELOADER_BARS,
  }
}
