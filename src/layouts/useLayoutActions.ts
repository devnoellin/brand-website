import { computed, watch, type Ref, type WatchStopHandle } from 'vue'
import { useRouter } from 'vue-router'
import gsap from 'gsap'
import { destroyLenisScroll, initLenisScroll } from '@/core/motion/useLenisScroll'
import { useExperienceStore } from '@/core/motion/usePageTransition'
import { useLayoutStore } from '@/layouts/useLayoutStore'

const DRAWER_OPEN_DURATION_SEC = 0.85
const DRAWER_CLOSE_DURATION_SEC = 0.65

export interface LayoutMenuItem {
  index: string
  path: string
  labelKey: string
  preview: string
}

export const MENU_ITEMS: LayoutMenuItem[] = [
  { index: '01', path: '/', labelKey: 'nav.home', preview: '/images/hero-sanctuary.jpg' },
  { index: '02', path: '/stays', labelKey: 'nav.stays', preview: '/images/stay-ridge-villa.jpg' },
  {
    index: '03',
    path: '/expeditions',
    labelKey: 'nav.expeditions',
    preview: '/images/exp-ridge-trail.jpg',
  },
  {
    index: '04',
    path: '/journal',
    labelKey: 'nav.journal',
    preview: '/images/exp-alpine-dining.jpg',
  },
]

export function initAppSmoothScroll(): void {
  initLenisScroll()
}

export function destroyAppSmoothScroll(): void {
  destroyLenisScroll()
}

function animateMenuDrawer(
  drawerEl: HTMLElement | null,
  isOpen: boolean,
  getIsMenuOpen: () => boolean
): void {
  if (!drawerEl) {
    return
  }
  if (isOpen) {
    gsap.set(drawerEl, { pointerEvents: 'auto', autoAlpha: 1 })
    gsap.fromTo(
      drawerEl,
      { '--mask-y': '100%' },
      { '--mask-y': '0%', duration: DRAWER_OPEN_DURATION_SEC, ease: 'power4.inOut' }
    )

    return
  }

  gsap.to(drawerEl, {
    '--mask-y': '100%',
    duration: DRAWER_CLOSE_DURATION_SEC,
    ease: 'power3.inOut',
    onComplete: () => {
      if (!getIsMenuOpen()) {
        gsap.set(drawerEl, { pointerEvents: 'none', autoAlpha: 0 })
      }
    },
  })
}

export function useLayoutActions() {
  const router = useRouter()
  const experienceStore = useExperienceStore()
  const layoutStore = useLayoutStore()
  let stopMenuDrawerWatch: WatchStopHandle | null = null

  const isMenuOpen = computed(() => experienceStore.isMenuOpen)

  const handleMenuDrawerKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && experienceStore.isMenuOpen) {
      experienceStore.closeMenu()
    }
  }

  function navigateTo(path: string): void {
    void experienceStore.navigateWithCurtain(router, path)
  }

  function openInquiry(): void {
    experienceStore.openInquiry()
  }

  function toggleMenu(): void {
    experienceStore.toggleMenu()
  }

  function selectMenuPreview(previewPath: string): void {
    layoutStore.hoveredMenuPreview = previewPath
  }

  function bindMenuDrawer(drawerRef: Ref<HTMLElement | null>): void {
    window.addEventListener('keydown', handleMenuDrawerKeydown)
    if (stopMenuDrawerWatch) {
      stopMenuDrawerWatch()
    }
    stopMenuDrawerWatch = watch(
      () => experienceStore.isMenuOpen,
      (isOpen) => {
        animateMenuDrawer(drawerRef.value, isOpen, () => experienceStore.isMenuOpen)
      }
    )
  }

  function unbindMenuDrawer(): void {
    window.removeEventListener('keydown', handleMenuDrawerKeydown)
    if (stopMenuDrawerWatch) {
      stopMenuDrawerWatch()
      stopMenuDrawerWatch = null
    }
  }

  return {
    isMenuOpen,
    navigateTo,
    openInquiry,
    toggleMenu,
    selectMenuPreview,
    bindMenuDrawer,
    unbindMenuDrawer,
  }
}
