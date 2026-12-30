import { defineStore } from 'pinia'
import { ref } from 'vue'

const DEFAULT_MENU_PREVIEW = '/images/hero-sanctuary.jpg'

/**
 * 全站版面外框純狀態倉儲（僅含響應式狀態，所有修改均由 useLayoutActions 協調）。
 */
export const useLayoutStore = defineStore('layout', () => {
  const hoveredMenuPreview = ref(DEFAULT_MENU_PREVIEW)

  return {
    hoveredMenuPreview,
  }
})
