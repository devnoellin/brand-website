import { defineStore } from 'pinia'
import { reactive, ref } from 'vue'
import type { InquiryFormState } from './inquiry.types'

/**
 * 預約諮詢抽屜純狀態倉儲（僅含響應式狀態，所有修改均由 useInquiryAction 協調）。
 */
export const useInquiryStore = defineStore('inquiry', () => {
  const formState = reactive<InquiryFormState>({
    guestName: '',
    guestEmail: '',
    season: 'summer',
    guestCount: '2',
    notes: '',
  })

  const validationError = ref('')
  const isSubmitted = ref(false)

  return {
    formState,
    validationError,
    isSubmitted,
  }
})
