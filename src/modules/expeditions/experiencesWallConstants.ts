/**
 * 體驗牆負邊距疊牌陣列的初始斜角、位移偏移與 GSAP 捲動常數。
 */

export const EXP_CARD_ROT_1 = -6.5
export const EXP_CARD_ROT_2 = 6.2
export const EXP_CARD_ROT_3 = -5.4
export const EXP_CARD_ROT_4 = 5.2
export const EXP_CARD_ROT_5 = -4.8
export const EXP_CARD_ROT_6 = 5.8

export const EXPERIENCE_START_ROTATIONS = [
  EXP_CARD_ROT_1,
  EXP_CARD_ROT_2,
  EXP_CARD_ROT_3,
  EXP_CARD_ROT_4,
  EXP_CARD_ROT_5,
  EXP_CARD_ROT_6,
] as const

export const EXPERIENCE_END_ROTATION_RATIO = -0.22
export const EXPERIENCE_START_OFFSET_Y_PX = 46
export const EXPERIENCE_END_OFFSET_Y_PX = -18
export const EXPERIENCE_SCRUB_DURATION = 0.75

export const EXPERIENCE_STACK_CLASSES = [
  'md:col-span-6 md:col-start-1 z-[6]',
  'md:col-span-6 md:col-start-7 md:mt-20 md:-mb-12 z-[5]',
  'md:col-span-6 md:col-start-2 md:-mt-10 md:-mb-10 z-[4]',
  'md:col-span-6 md:col-start-7 md:mt-14 md:-mb-8 z-[3]',
  'md:col-span-6 md:col-start-1 md:-mt-12 z-[2]',
  'md:col-span-6 md:col-start-7 md:mt-16 z-[1]',
] as const
