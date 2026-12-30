/**
 * 莊園周邊六大高山秘境地標資料（供非對稱等高線地圖與跨欄進度圓環卡聯動使用）。
 */

export interface SanctuaryLandmark {
  id: string
  indexLabel: string
  x: number
  y: number
  distanceValue: string
  distanceUnitKey: string
  titleKey: string
  captionKey: string
  image: string
}

export const SANCTUARY_LANDMARKS: readonly [SanctuaryLandmark, ...SanctuaryLandmark[]] = [
  {
    id: 'east-crest',
    indexLabel: '01',
    x: 72,
    y: 26,
    distanceValue: '12 MIN',
    distanceUnitKey: 'locationOverlap.walkLabel',
    titleKey: 'locationOverlap.items.eastCrest.title',
    captionKey: 'locationOverlap.items.eastCrest.caption',
    image: '/images/alpine-peaks-forest.jpg',
  },
  {
    id: 'thermal-cliff',
    indexLabel: '02',
    x: 15,
    y: 30,
    distanceValue: '04 MIN',
    distanceUnitKey: 'locationOverlap.walkLabel',
    titleKey: 'locationOverlap.items.thermalCliff.title',
    captionKey: 'locationOverlap.items.thermalCliff.caption',
    image: '/images/exp-thermal-bath.jpg',
  },
  {
    id: 'cypress-gorge',
    indexLabel: '03',
    x: 18,
    y: 72,
    distanceValue: '18 MIN',
    distanceUnitKey: 'locationOverlap.walkLabel',
    titleKey: 'locationOverlap.items.cypressGorge.title',
    captionKey: 'locationOverlap.items.cypressGorge.caption',
    image: '/images/stay-forest-loft.jpg',
  },
  {
    id: 'cloud-trail',
    indexLabel: '04',
    x: 56,
    y: 54,
    distanceValue: '25 MIN',
    distanceUnitKey: 'locationOverlap.walkLabel',
    titleKey: 'locationOverlap.items.cloudTrail.title',
    captionKey: 'locationOverlap.items.cloudTrail.caption',
    image: '/images/exp-ridge-trail.jpg',
  },
  {
    id: 'hearth-house',
    indexLabel: '05',
    x: 48,
    y: 18,
    distanceValue: '03 MIN',
    distanceUnitKey: 'locationOverlap.walkLabel',
    titleKey: 'locationOverlap.items.hearthHouse.title',
    captionKey: 'locationOverlap.items.hearthHouse.caption',
    image: '/images/exp-alpine-dining.jpg',
  },
  {
    id: 'north-observatory',
    indexLabel: '06',
    x: 78,
    y: 68,
    distanceValue: '35 MIN',
    distanceUnitKey: 'locationOverlap.walkLabel',
    titleKey: 'locationOverlap.items.observatory.title',
    captionKey: 'locationOverlap.items.observatory.caption',
    image: '/images/season-winter-ridge.jpg',
  },
]
