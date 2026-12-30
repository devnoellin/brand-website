import { onMounted, onUnmounted, type Ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const PARALLAX_SHIFT_PERCENT = 6
const HEADING_REVEAL_OFFSET_Y_PX = 36
const HEADING_REVEAL_DURATION_SEC = 0.9
const CARD_REVEAL_OFFSET_Y_PX = 42
const CARD_REVEAL_DURATION_SEC = 0.85

function bindLineReveals(root: HTMLElement): void {
  const lines = root.querySelectorAll<HTMLElement>('[data-reveal="line"]')

  lines.forEach((line) => {
    gsap.fromTo(
      line,
      { clipPath: 'inset(0% 100% 0% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.05,
        ease: 'power3.inOut',
        scrollTrigger: {
          trigger: line,
          start: 'top 88%',
          once: true,
        },
      }
    )
  })
}

function bindFadeSlideReveals(
  root: HTMLElement,
  selector: string,
  offsetY: number,
  duration: number,
  start: string
): void {
  const nodes = root.querySelectorAll<HTMLElement>(selector)

  nodes.forEach((node) => {
    gsap.fromTo(
      node,
      { y: offsetY, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: node,
          start,
          once: true,
        },
      }
    )
  })
}

function bindParallaxNodes(root: HTMLElement, direction: 'up' | 'down'): void {
  const fromPercent = direction === 'up' ? PARALLAX_SHIFT_PERCENT : -PARALLAX_SHIFT_PERCENT
  const toPercent = -fromPercent
  const nodes = root.querySelectorAll<HTMLElement>(`[data-parallax="${direction}"]`)

  nodes.forEach((el) => {
    gsap.fromTo(
      el,
      { yPercent: fromPercent },
      {
        yPercent: toPercent,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
        },
      }
    )
  })
}

/**
 * 全站統一捲動編導引擎：
 * - [data-reveal="line"]：分隔線由左至右 clip-path 拉開
 * - [data-reveal="heading"]：標題由下而上平滑浮現
 * - [data-reveal="card"]：元素節奏進場
 * - [data-parallax="up" | "down"]：跨欄雙向反向視差錯層
 */
export function useScrollChoreography(containerRef: Ref<HTMLElement | null>): void {
  let ctx: gsap.Context | null = null

  function bind(): void {
    ctx?.revert()
    const root = containerRef.value

    if (!root) {
      return
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    ctx = gsap.context(() => {
      bindLineReveals(root)
      bindFadeSlideReveals(
        root,
        '[data-reveal="heading"]',
        HEADING_REVEAL_OFFSET_Y_PX,
        HEADING_REVEAL_DURATION_SEC,
        'top 86%'
      )
      bindFadeSlideReveals(
        root,
        '[data-reveal="card"]',
        CARD_REVEAL_OFFSET_Y_PX,
        CARD_REVEAL_DURATION_SEC,
        'top 88%'
      )
      bindParallaxNodes(root, 'up')
      bindParallaxNodes(root, 'down')
    }, root)
  }

  onMounted(() => {
    requestAnimationFrame(bind)
  })

  onUnmounted(() => {
    ctx?.revert()
  })
}
