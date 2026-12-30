import { watch, type WatchStopHandle } from 'vue'
import { useExperienceStore } from '@/core/motion/usePageTransition'
import { useInquiryStore } from '@/modules/inquiry/useInquiryStore'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function useInquiryAction() {
  const experienceStore = useExperienceStore()
  const inquiryStore = useInquiryStore()
  let stopDrawerOpenWatch: WatchStopHandle | null = null

  const handleDrawerKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && experienceStore.isInquiryOpen) {
      experienceStore.closeInquiry()
    }
  }

  function openInquiry(subject = ''): void {
    experienceStore.openInquiry(subject)
  }

  function closeInquiry(): void {
    experienceStore.closeInquiry()
  }

  function syncDrawerOpenState(isOpen: boolean, contextNotes: string): void {
    if (!isOpen) {
      return
    }
    inquiryStore.isSubmitted = false
    inquiryStore.validationError = ''
    if (contextNotes) {
      inquiryStore.formState.notes = contextNotes
    }
  }

  function submitInquiry(requiredErrorMessage: string): void {
    const trimmedName = inquiryStore.formState.guestName.trim()
    const trimmedEmail = inquiryStore.formState.guestEmail.trim()
    const isValidEmail = EMAIL_PATTERN.test(trimmedEmail)

    if (!trimmedName || !isValidEmail) {
      inquiryStore.validationError = requiredErrorMessage

      return
    }

    inquiryStore.validationError = ''
    inquiryStore.isSubmitted = true
  }

  function bindDrawerListeners(): void {
    window.addEventListener('keydown', handleDrawerKeydown)
    if (stopDrawerOpenWatch) {
      stopDrawerOpenWatch()
    }
    stopDrawerOpenWatch = watch(
      () => experienceStore.isInquiryOpen,
      (isOpen) => {
        syncDrawerOpenState(isOpen, experienceStore.inquiryContext)
      }
    )
  }

  function unbindDrawerListeners(): void {
    window.removeEventListener('keydown', handleDrawerKeydown)
    if (stopDrawerOpenWatch) {
      stopDrawerOpenWatch()
      stopDrawerOpenWatch = null
    }
  }

  return {
    openInquiry,
    closeInquiry,
    bindDrawerListeners,
    unbindDrawerListeners,
    syncDrawerOpenState,
    submitInquiry,
  }
}
