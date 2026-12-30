import { computed, onMounted, ref, type Ref } from 'vue'
import gsap from 'gsap'
import { useExperienceStore } from '@/core/motion/usePageTransition'

/**
 * 240 格直條檜木格柵對角線百葉換場幕簾（12 列 × 20 欄 = 240 cells），
 * 參考 sondaven.com 路由轉場的 scaleX 波浪開闔機制。
 */

const TOTAL_COLUMNS = 20
const TOTAL_ROWS = 12
const TOTAL_CELLS = TOTAL_COLUMNS * TOTAL_ROWS
const COVER_OVERLAY_OPACITY = 0.72
const COVER_OVERLAY_DURATION_SEC = 0.3
const COVER_SLAT_SCALE_X = 1.04
const COVER_SLAT_DURATION_SEC = 0.42
const COVER_STAGGER_AMOUNT_SEC = 0.24
const COVER_SLAT_START_OFFSET_SEC = 0.02
const REVEAL_SLAT_DURATION_SEC = 0.44
const REVEAL_STAGGER_AMOUNT_SEC = 0.22
const REVEAL_OVERLAY_DURATION_SEC = 0.36
const REVEAL_OVERLAY_START_OFFSET_SEC = 0.12

interface CurtainDomRefs {
  rootRef: Ref<HTMLElement | null>
  overlayRef: Ref<HTMLElement | null>
  cellRefs: Ref<HTMLElement[]>
  activeTimeline: { current: gsap.core.Timeline | null }
}

function playCurtainCover(refs: CurtainDomRefs): Promise<void> {
  return new Promise((resolve) => {
    const rootEl = refs.rootRef.value
    const overlayEl = refs.overlayRef.value
    const cells = refs.cellRefs.value

    if (!rootEl || !overlayEl || cells.length === 0) {
      resolve()

      return
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReducedMotion) {
      resolve()

      return
    }

    refs.activeTimeline.current?.kill()
    gsap.set(rootEl, { autoAlpha: 1 })
    gsap.set(cells, { scaleX: 0, transformOrigin: 'left center' })

    const tl = gsap.timeline({ onComplete: resolve })

    refs.activeTimeline.current = tl
    tl.to(overlayEl, { opacity: COVER_OVERLAY_OPACITY, duration: COVER_OVERLAY_DURATION_SEC, ease: 'power2.out' }, 0)
    tl.to(
      cells,
      {
        scaleX: COVER_SLAT_SCALE_X,
        duration: COVER_SLAT_DURATION_SEC,
        ease: 'power3.inOut',
        stagger: {
          grid: [TOTAL_ROWS, TOTAL_COLUMNS],
          from: 'start',
          amount: COVER_STAGGER_AMOUNT_SEC,
        },
      },
      COVER_SLAT_START_OFFSET_SEC
    )
  })
}

function playCurtainReveal(refs: CurtainDomRefs): Promise<void> {
  return new Promise((resolve) => {
    const rootEl = refs.rootRef.value
    const overlayEl = refs.overlayRef.value
    const cells = refs.cellRefs.value

    if (!rootEl || !overlayEl || cells.length === 0) {
      resolve()

      return
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReducedMotion) {
      gsap.set(rootEl, { autoAlpha: 0 })
      resolve()

      return
    }

    refs.activeTimeline.current?.kill()
    gsap.set(cells, { transformOrigin: 'right center' })

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(rootEl, { autoAlpha: 0 })
        resolve()
      },
    })

    refs.activeTimeline.current = tl

    tl.to(
      cells,
      {
        scaleX: 0,
        duration: REVEAL_SLAT_DURATION_SEC,
        ease: 'power3.inOut',
        stagger: {
          grid: [TOTAL_ROWS, TOTAL_COLUMNS],
          from: 'end',
          amount: REVEAL_STAGGER_AMOUNT_SEC,
        },
      },
      0
    )
    tl.to(
      overlayEl,
      { opacity: 0, duration: REVEAL_OVERLAY_DURATION_SEC, ease: 'power2.in' },
      REVEAL_OVERLAY_START_OFFSET_SEC
    )
  })
}

export function useTransitionCurtain(
  rootRef: Ref<HTMLElement | null>,
  overlayRef: Ref<HTMLElement | null>
) {
  const experienceStore = useExperienceStore()
  const cellRefs = ref<HTMLElement[]>([])
  const activeTimeline: { current: gsap.core.Timeline | null } = { current: null }
  const domRefs: CurtainDomRefs = { rootRef, overlayRef, cellRefs, activeTimeline }

  const curtainPhase = computed(() => experienceStore.curtainPhase)

  function setCellRef(el: unknown, index: number): void {
    if (el instanceof HTMLElement) {
      cellRefs.value[index] = el
    }
  }

  onMounted(() => {
    if (rootRef.value) {
      gsap.set(rootRef.value, { autoAlpha: 0 })
    }
    experienceStore.registerCurtainCallbacks({
      cover: () => playCurtainCover(domRefs),
      reveal: () => playCurtainReveal(domRefs),
    })
  })

  return {
    curtainPhase,
    totalCells: TOTAL_CELLS,
    setCellRef,
  }
}
