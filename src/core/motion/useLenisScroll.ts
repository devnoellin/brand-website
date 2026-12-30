import { ref } from 'vue'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const HEADER_THEME_PROBE_Y_PX = 48
const HEADER_HIDE_SCROLL_DELTA_PX = 6
const LENIS_EASING_OFFSET = 1.001
const LENIS_EASING_DECAY_RATE = 10
const MS_PER_SECOND = 1000
const NATIVE_SCROLL_SYNC_EPSILON_PX = 0.5

const scrollY = ref(0)
const scrollProgress = ref(0)
const isHeaderHidden = ref(false)
const activeHeaderSurface = ref<'dark' | 'light'>('dark')

let lenisInstance: Lenis | null = null
let tickerCallback: ((time: number) => void) | null = null
let nativeScrollHandler: (() => void) | null = null
let lastScrollPosition = 0

function detectHeaderSurface(): void {
  const mainEl = document.querySelector('main')

  if (!mainEl || mainEl.children.length === 0) {
    return
  }

  const themedSections = document.querySelectorAll<HTMLElement>('[data-header-theme]')

  if (themedSections.length === 0) {
    return
  }

  let matchedTheme: 'dark' | 'light' = activeHeaderSurface.value

  for (const section of themedSections) {
    const rect = section.getBoundingClientRect()

    if (rect.top <= HEADER_THEME_PROBE_Y_PX && rect.bottom > HEADER_THEME_PROBE_Y_PX) {
      const theme = section.dataset.headerTheme

      if (theme === 'light' || theme === 'dark') {
        matchedTheme = theme
      }
      break
    }
  }

  activeHeaderSurface.value = matchedTheme
}

function handleScrollUpdate(currentY: number): void {
  scrollY.value = currentY
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)

  scrollProgress.value = Math.min(1, Math.max(0, currentY / maxScroll))

  const delta = currentY - lastScrollPosition

  if (currentY < 100) {
    isHeaderHidden.value = false
  } else if (delta > HEADER_HIDE_SCROLL_DELTA_PX) {
    isHeaderHidden.value = true
  } else if (delta < -HEADER_HIDE_SCROLL_DELTA_PX) {
    isHeaderHidden.value = false
  }

  lastScrollPosition = currentY
  detectHeaderSurface()
}

export function initLenisScroll(): void {
  if (lenisInstance) {
    return
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (prefersReducedMotion) {
    window.addEventListener('scroll', () => handleScrollUpdate(window.scrollY), { passive: true })
    detectHeaderSurface()

    return
  }

  lenisInstance = new Lenis({
    duration: 0.9,
    easing: (t: number) => Math.min(1, LENIS_EASING_OFFSET - Math.pow(2, -LENIS_EASING_DECAY_RATE * t)),
    orientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1.18,
    touchMultiplier: 1.5,
  })

  lenisInstance.on('scroll', ({ scroll }: { scroll: number }) => {
    ScrollTrigger.update()
    handleScrollUpdate(scroll)
  })

  tickerCallback = (time: number) => {
    lenisInstance?.raf(time * MS_PER_SECOND)
  }

  gsap.ticker.add(tickerCallback)
  gsap.ticker.lagSmoothing(0)

  // 同步監聽原生捲動（拖曳捲軸／鍵盤／window.scrollTo）確保 scrollY 永不漏訊
  nativeScrollHandler = () => {
    const nativeY = window.scrollY

    if (Math.abs(nativeY - scrollY.value) > NATIVE_SCROLL_SYNC_EPSILON_PX) {
      ScrollTrigger.update()
      handleScrollUpdate(nativeY)
    }
  }
  window.addEventListener('scroll', nativeScrollHandler, { passive: true })
  detectHeaderSurface()
}

export function destroyLenisScroll(): void {
  if (nativeScrollHandler) {
    window.removeEventListener('scroll', nativeScrollHandler)
    nativeScrollHandler = null
  }
  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback)
    tickerCallback = null
  }
  if (lenisInstance) {
    lenisInstance.destroy()
    lenisInstance = null
  }
}

export function lockSmoothScroll(): void {
  lenisInstance?.stop()
  document.documentElement.classList.add('lenis-stopped')
}

export function unlockSmoothScroll(): void {
  document.documentElement.classList.remove('lenis-stopped')
  lenisInstance?.start()
}

export function resetScrollImmediate(): void {
  if (lenisInstance) {
    lenisInstance.scrollTo(0, { immediate: true })
  } else {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
  lastScrollPosition = 0
  scrollY.value = 0
  scrollProgress.value = 0
  isHeaderHidden.value = false
  requestAnimationFrame(() => {
    ScrollTrigger.refresh()
    detectHeaderSurface()
  })
}

export function scrollToElement(selector: string): void {
  const target = document.querySelector<HTMLElement>(selector)

  if (!target) {
    return
  }
  if (lenisInstance) {
    lenisInstance.scrollTo(target, { offset: -20, duration: 1.25 })

    return
  }
  target.scrollIntoView({ behavior: 'smooth' })
}

export function useLenisState() {
  return {
    scrollY,
    scrollProgress,
    isHeaderHidden,
    activeHeaderSurface,
    detectHeaderSurface,
  }
}
