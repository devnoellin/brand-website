import { createI18n } from 'vue-i18n'
import zhTW from './locales/zh-TW'
import enUS from './locales/en-US'

export type AppLocale = 'zh-TW' | 'en-US'

const STORAGE_KEY = 'monterra_locale'

function resolveInitialLocale(): AppLocale {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)

    if (saved === 'zh-TW' || saved === 'en-US') {
      return saved
    }
  } catch {
    return 'zh-TW'
  }

  return 'zh-TW'
}

export const i18n = createI18n({
  legacy: false,
  locale: resolveInitialLocale(),
  fallbackLocale: 'zh-TW',
  messages: {
    'zh-TW': zhTW,
    'en-US': enUS,
  },
})

export function setAppLocale(nextLocale: AppLocale): void {
  i18n.global.locale.value = nextLocale
  document.documentElement.lang = nextLocale

  try {
    window.localStorage.setItem(STORAGE_KEY, nextLocale)
  } catch {
    // 忽略隱私模式儲存限制
  }
}
