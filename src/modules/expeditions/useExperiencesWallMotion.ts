import { onMounted, onUnmounted, type Ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  EXPERIENCE_END_OFFSET_Y_PX,
  EXPERIENCE_END_ROTATION_RATIO,
  EXPERIENCE_SCRUB_DURATION,
  EXPERIENCE_START_OFFSET_Y_PX,
  EXPERIENCE_START_ROTATIONS,
} from './experiencesWallConstants'

gsap.registerPlugin(ScrollTrigger)

/**
 * 體驗疊牌牆（GSAP ScrollTrigger）斜角轉正捲動視差動效。
 */
export function useExperiencesWallMotion(wallRef: Ref<HTMLElement | null>): void {
  let gsapContext: gsap.Context | null = null

  onMounted(() => {
    const root = wallRef.value

    if (!root) {
      return
    }
    const isReducedMotionPreferred = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (isReducedMotionPreferred) {
      return
    }

    gsapContext = gsap.context(() => {
      const cards = root.querySelectorAll<HTMLElement>('.experience-stack-card')

      cards.forEach((card, index) => {
        const startRot = EXPERIENCE_START_ROTATIONS[index % EXPERIENCE_START_ROTATIONS.length] ?? 0

        gsap.fromTo(
          card,
          { rotation: startRot, y: EXPERIENCE_START_OFFSET_Y_PX },
          {
            rotation: startRot * EXPERIENCE_END_ROTATION_RATIO,
            y: EXPERIENCE_END_OFFSET_Y_PX,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: EXPERIENCE_SCRUB_DURATION,
            },
          }
        )
      })
    }, root)
  })

  onUnmounted(() => {
    gsapContext?.revert()
  })
}
