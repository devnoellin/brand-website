import { defineStore } from 'pinia'
import { ref, type Ref } from 'vue'
import type { Router } from 'vue-router'
import { lockSmoothScroll, resetScrollImmediate, unlockSmoothScroll } from './useLenisScroll'

type CurtainPhase = 'idle' | 'covering' | 'covered' | 'revealing'

type CurtainCallbacks = {
  cover: () => Promise<void>
  reveal: () => Promise<void>
}

const CURTAIN_SETTLE_DELAY_MS = 75

interface CurtainRuntime {
  curtainPhase: Ref<CurtainPhase>
  isTransitioning: Ref<boolean>
  callbacks: CurtainCallbacks | null
  activeTransitionToken: number
  closeOverlays: () => void
}

async function executeCurtainSequence(
  runtime: CurtainRuntime,
  router: Router,
  targetPath: string,
  token: number
): Promise<void> {
  if (runtime.callbacks) {
    runtime.curtainPhase.value = 'covering'
    await runtime.callbacks.cover()
  }
  if (token !== runtime.activeTransitionToken) {
    return
  }

  runtime.curtainPhase.value = 'covered'
  await router.push(targetPath)
  resetScrollImmediate()

  await new Promise((resolve) => window.setTimeout(resolve, CURTAIN_SETTLE_DELAY_MS))
  if (token !== runtime.activeTransitionToken) {
    return
  }

  if (runtime.callbacks) {
    runtime.curtainPhase.value = 'revealing'
    await runtime.callbacks.reveal()
  }
}

async function runCurtainNavigation(
  runtime: CurtainRuntime,
  router: Router,
  targetPath: string
): Promise<void> {
  const phase = runtime.curtainPhase.value

  if (phase === 'covering' || phase === 'covered') {
    return
  }
  if (router.currentRoute.value.fullPath === targetPath) {
    runtime.closeOverlays()
    resetScrollImmediate()

    return
  }

  const token = ++runtime.activeTransitionToken

  runtime.isTransitioning.value = true
  runtime.closeOverlays()
  lockSmoothScroll()

  try {
    await executeCurtainSequence(runtime, router, targetPath, token)
  } finally {
    if (token === runtime.activeTransitionToken) {
      runtime.curtainPhase.value = 'idle'
      runtime.isTransitioning.value = false
      unlockSmoothScroll()
    }
  }
}

export const useExperienceStore = defineStore('experience', () => {
  const isPreloaderVisible = ref(true)
  const isMenuOpen = ref(false)
  const isInquiryOpen = ref(false)
  const inquiryContext = ref('')
  const curtainPhase = ref<CurtainPhase>('idle')
  const isTransitioning = ref(false)

  function unlockScrollIfClear(): void {
    if (!isMenuOpen.value && !isInquiryOpen.value && !isPreloaderVisible.value) {
      unlockSmoothScroll()
    }
  }

  function closeMenu(): void {
    isMenuOpen.value = false
    unlockScrollIfClear()
  }

  function closeInquiry(): void {
    isInquiryOpen.value = false
    unlockScrollIfClear()
  }

  const runtime: CurtainRuntime = {
    curtainPhase,
    isTransitioning,
    callbacks: null,
    activeTransitionToken: 0,
    closeOverlays: () => {
      closeMenu()
      closeInquiry()
    },
  }

  function registerCurtainCallbacks(callbacks: CurtainCallbacks): void {
    runtime.callbacks = callbacks
  }

  function finishPreloader(): void {
    isPreloaderVisible.value = false
    unlockSmoothScroll()
  }

  function openMenu(): void {
    isInquiryOpen.value = false
    isMenuOpen.value = true
    lockSmoothScroll()
  }

  function toggleMenu(): void {
    if (isMenuOpen.value) {
      closeMenu()

      return
    }
    openMenu()
  }

  function openInquiry(subject = ''): void {
    isMenuOpen.value = false
    inquiryContext.value = subject
    isInquiryOpen.value = true
    lockSmoothScroll()
  }

  function navigateWithCurtain(router: Router, targetPath: string): Promise<void> {
    return runCurtainNavigation(runtime, router, targetPath)
  }

  return {
    isPreloaderVisible,
    isMenuOpen,
    isInquiryOpen,
    inquiryContext,
    curtainPhase,
    isTransitioning,
    registerCurtainCallbacks,
    finishPreloader,
    openMenu,
    closeMenu,
    toggleMenu,
    openInquiry,
    closeInquiry,
    navigateWithCurtain,
  }
})
