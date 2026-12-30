import { computed, onMounted, onUnmounted, ref, watch, type Ref } from 'vue'
import { useRouter } from 'vue-router'
import { useExperienceStore } from '@/core/motion/usePageTransition'
import { useLenisState } from '@/core/motion/useLenisScroll'
import {
  HALF_RATIO,
  clampRange,
  clampUnit,
  computeHeroTitleStyle,
  computeHeroVillaFrameStyle,
} from '../homeHeroConstants'

/**
 * 380vh 三層夾心電影開場 Hero 的捲動進度、指標視差與導覽動效邏輯。
 */
export function useHeroStageMotion(heroSectionRef: Ref<HTMLElement | null>) {
  const router = useRouter()
  const experienceStore = useExperienceStore()
  const { scrollProgress: globalScrollProgress } = useLenisState()

  const localProgress = ref(0)
  const pointerX = ref(0)
  const pointerY = ref(0)

  function syncHeroProgress(): void {
    const el = heroSectionRef.value

    if (!el) {
      return
    }
    const rect = el.getBoundingClientRect()
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight)

    localProgress.value = clampUnit(-rect.top / scrollable)
  }

  function handlePointerMove(event: PointerEvent): void {
    const nx = (event.clientX / Math.max(1, window.innerWidth) - HALF_RATIO) * 2
    const ny = (event.clientY / Math.max(1, window.innerHeight) - HALF_RATIO) * 2

    pointerX.value = clampRange(nx, -1, 1)
    pointerY.value = clampRange(ny, -1, 1)
  }

  const titleLayerStyle = computed(() => computeHeroTitleStyle(localProgress.value))
  const villaFrameStyle = computed(() => computeHeroVillaFrameStyle(localProgress.value))

  function goToStays(): void {
    void experienceStore.navigateWithCurtain(router, '/stays')
  }

  function scrollToPrologue(): void {
    document.querySelector('#prologue')?.scrollIntoView({ behavior: 'smooth' })
  }

  watch(globalScrollProgress, () => {
    syncHeroProgress()
  })

  onMounted(() => {
    syncHeroProgress()
    window.addEventListener('scroll', syncHeroProgress, { passive: true })
    window.addEventListener('resize', syncHeroProgress, { passive: true })
  })

  onUnmounted(() => {
    window.removeEventListener('scroll', syncHeroProgress)
    window.removeEventListener('resize', syncHeroProgress)
  })

  return {
    localProgress,
    pointerX,
    pointerY,
    titleLayerStyle,
    villaFrameStyle,
    handlePointerMove,
    goToStays,
    scrollToPrologue,
  }
}
