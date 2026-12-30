/**
 * 佈局視覺元件（開場幕簾與環境音波形）的穩定識別與尺寸配置資料。
 */

export interface PreloaderBarItem {
  id: string
  heightPx: number
  thresholdPercent: number
}

export interface SoundWaveBarItem {
  id: string
  heightPx: number
  delay: string
}

export const PRELOADER_BARS: readonly PreloaderBarItem[] = [
  { id: 'bar-01', heightPx: 18, thresholdPercent: 0 },
  { id: 'bar-02', heightPx: 30, thresholdPercent: 8 },
  { id: 'bar-03', heightPx: 44, thresholdPercent: 16 },
  { id: 'bar-04', heightPx: 62, thresholdPercent: 24 },
  { id: 'bar-05', heightPx: 48, thresholdPercent: 32 },
  { id: 'bar-06', heightPx: 36, thresholdPercent: 40 },
  { id: 'bar-07', heightPx: 56, thresholdPercent: 48 },
  { id: 'bar-08', heightPx: 74, thresholdPercent: 56 },
  { id: 'bar-09', heightPx: 58, thresholdPercent: 64 },
  { id: 'bar-10', heightPx: 40, thresholdPercent: 72 },
  { id: 'bar-11', heightPx: 26, thresholdPercent: 80 },
  { id: 'bar-12', heightPx: 16, thresholdPercent: 88 },
]

export const SOUND_WAVE_BARS: readonly SoundWaveBarItem[] = [
  { id: 'wave-01', heightPx: 5, delay: '0ms' },
  { id: 'wave-02', heightPx: 8, delay: '140ms' },
  { id: 'wave-03', heightPx: 11, delay: '280ms' },
  { id: 'wave-04', heightPx: 7, delay: '90ms' },
]
