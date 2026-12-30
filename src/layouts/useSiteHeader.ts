import { computed, nextTick, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { setAppLocale } from '@/core/i18n'
import { useLenisState } from '@/core/motion/useLenisScroll'
import { useExperienceStore } from '@/core/motion/usePageTransition'

const HEADER_ELEVATE_SCROLL_THRESHOLD_PX = 40

export function useSiteHeader() {
  const { locale } = useI18n()
  const route = useRoute()
  const router = useRouter()
  const experienceStore = useExperienceStore()
  const { isHeaderHidden, activeHeaderSurface, scrollY, detectHeaderSurface } = useLenisState()

  watch(
    () => route.fullPath,
    () => {
      const metaTheme = route.meta.headerTheme

      if (metaTheme === 'light' || metaTheme === 'dark') {
        activeHeaderSurface.value = metaTheme
      }
      void nextTick(() => {
        requestAnimationFrame(detectHeaderSurface)
      })
    },
    { immediate: true }
  )

  const isMenuOpen = computed(() => experienceStore.isMenuOpen)

  const isLightBar = computed(
    () => activeHeaderSurface.value === 'light' && !experienceStore.isMenuOpen
  )

  const isElevated = computed(
    () => scrollY.value > HEADER_ELEVATE_SCROLL_THRESHOLD_PX && !experienceStore.isMenuOpen
  )

  const headerSurfaceClass = computed(() => {
    if (!isElevated.value) {
      return 'bg-transparent'
    }
    if (isLightBar.value) {
      return 'bg-sand/85 backdrop-blur-md border-b border-ink/10'
    }

    return 'bg-obsidian/80 backdrop-blur-md border-b border-ivory/10'
  })

  function handleToggleLocale(): void {
    const nextLocale = locale.value === 'zh-TW' ? 'en-US' : 'zh-TW'

    setAppLocale(nextLocale)
  }

  function handleNavigate(path: string): void {
    void experienceStore.navigateWithCurtain(router, path)
  }

  function handleToggleMenu(): void {
    experienceStore.toggleMenu()
  }

  function handleOpenInquiry(): void {
    experienceStore.openInquiry()
  }

  return {
    isHeaderHidden,
    isMenuOpen,
    isLightBar,
    headerSurfaceClass,
    handleToggleLocale,
    handleNavigate,
    handleToggleMenu,
    handleOpenInquiry,
  }
}
