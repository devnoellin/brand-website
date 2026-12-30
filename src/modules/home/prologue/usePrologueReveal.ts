import { onMounted, onUnmounted, watch, type Ref, type WatchSource } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const INITIAL_TOKEN_OPACITY = 0.16
const INITIAL_TOKEN_OFFSET_Y = 8
const TOKEN_STAGGER_SECONDS = 0.035
const SCROLL_SCRUB_SMOOTHNESS = 0.5

/**
 * 序章逐字捲動揭露（GSAP ScrollTrigger）的生命週期與語系切換重綁定邏輯。
 */
export function usePrologueReveal(
  sectionRef: Ref<HTMLElement | null>,
  tokenContainerRef: Ref<HTMLElement | null>,
  localeSource: WatchSource<string>
): void {
  let gsapContext: gsap.Context | null = null

  function bindScrollReveal(): void {
    gsapContext?.revert()
    if (!sectionRef.value || !tokenContainerRef.value) {
      return
    }

    const isReducedMotionPreferred = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (isReducedMotionPreferred) {
      return
    }

    const tokenElements = tokenContainerRef.value.querySelectorAll<HTMLElement>('.split-token')

    if (tokenElements.length === 0) {
      return
    }

    gsapContext = gsap.context(() => {
      gsap.fromTo(
        tokenElements,
        { opacity: INITIAL_TOKEN_OPACITY, y: INITIAL_TOKEN_OFFSET_Y },
        {
          opacity: 1,
          y: 0,
          stagger: TOKEN_STAGGER_SECONDS,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.value,
            start: 'top 76%',
            end: 'bottom 60%',
            scrub: SCROLL_SCRUB_SMOOTHNESS,
          },
        }
      )
    }, sectionRef.value)
  }

  onMounted(() => {
    bindScrollReveal()
  })

  watch(localeSource, () => {
    requestAnimationFrame(bindScrollReveal)
  })

  onUnmounted(() => {
    gsapContext?.revert()
  })
}
