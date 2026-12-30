export interface StaySuite {
  slug: string
  code: string
  category: 'ridge' | 'forest' | 'pavilion'
  areaSqm: number
  elevationM: number
  maxGuests: number
  ratePerNightTwd: string
  heroImage: string
  galleryImages: string[]
  titleKey: string
  subtitleKey: string
  summaryKey: string
  architectureNoteKey: string
  featureKeys: string[]
}

export const STAYS_CATALOG: readonly [StaySuite, ...StaySuite[]] = [
  {
    slug: 'ridge-horizon-villa',
    code: '01',
    category: 'ridge',
    areaSqm: 78,
    elevationM: 2180,
    maxGuests: 2,
    ratePerNightTwd: 'NT$ 24,800',
    heroImage: '/images/stay-ridge-villa.jpg',
    galleryImages: [
      '/images/stay-ridge-villa.jpg',
      '/images/hero-sanctuary.jpg',
      '/images/exp-thermal-bath.jpg',
    ],
    titleKey: 'stays.items.ridge.title',
    subtitleKey: 'stays.items.ridge.subtitle',
    summaryKey: 'stays.items.ridge.summary',
    architectureNoteKey: 'stays.items.ridge.architectureNote',
    featureKeys: [
      'stays.features.mineralTub',
      'stays.features.hinokiLouvers',
      'stays.features.privateDeck',
      'stays.features.hearthFireplace',
    ],
  },
  {
    slug: 'cloud-cantilever-pavilion',
    code: '02',
    category: 'pavilion',
    areaSqm: 112,
    elevationM: 2240,
    maxGuests: 4,
    ratePerNightTwd: 'NT$ 36,500',
    heroImage: '/images/stay-cloud-pavilion.jpg',
    galleryImages: [
      '/images/stay-cloud-pavilion.jpg',
      '/images/season-winter-ridge.jpg',
      '/images/stay-ridge-villa.jpg',
    ],
    titleKey: 'stays.items.cloud.title',
    subtitleKey: 'stays.items.cloud.subtitle',
    summaryKey: 'stays.items.cloud.summary',
    architectureNoteKey: 'stays.items.cloud.architectureNote',
    featureKeys: [
      'stays.features.cantileverGlass',
      'stays.features.stargazingTerrace',
      'stays.features.mineralTub',
      'stays.features.privateCellar',
    ],
  },
  {
    slug: 'cedar-forest-loft',
    code: '03',
    category: 'forest',
    areaSqm: 94,
    elevationM: 2050,
    maxGuests: 3,
    ratePerNightTwd: 'NT$ 28,200',
    heroImage: '/images/stay-forest-loft.jpg',
    galleryImages: [
      '/images/stay-forest-loft.jpg',
      '/images/exp-alpine-dining.jpg',
      '/images/exp-ridge-trail.jpg',
    ],
    titleKey: 'stays.items.forest.title',
    subtitleKey: 'stays.items.forest.subtitle',
    summaryKey: 'stays.items.forest.summary',
    architectureNoteKey: 'stays.items.forest.architectureNote',
    featureKeys: [
      'stays.features.sunkenHearth',
      'stays.features.doubleHeight',
      'stays.features.hinokiLouvers',
      'stays.features.teaAlcove',
    ],
  },
  {
    slug: 'solstice-summit-house',
    code: '04',
    category: 'ridge',
    areaSqm: 146,
    elevationM: 2310,
    maxGuests: 4,
    ratePerNightTwd: 'NT$ 48,000',
    heroImage: '/images/season-winter-ridge.jpg',
    galleryImages: [
      '/images/season-winter-ridge.jpg',
      '/images/hero-sanctuary.jpg',
      '/images/stay-forest-loft.jpg',
    ],
    titleKey: 'stays.items.summit.title',
    subtitleKey: 'stays.items.summit.subtitle',
    summaryKey: 'stays.items.summit.summary',
    architectureNoteKey: 'stays.items.summit.architectureNote',
    featureKeys: [
      'stays.features.privateGuide',
      'stays.features.cantileverGlass',
      'stays.features.sunkenHearth',
      'stays.features.mineralTub',
    ],
  },
]

export function findStayBySlug(slug: string): StaySuite | undefined {
  return STAYS_CATALOG.find((suite) => suite.slug === slug)
}
