export interface JournalArticle {
  slug: string
  category: 'expedition' | 'architecture'
  publishedDate: string
  readingMinutes: number
  coverImage: string
  secondaryImage: string
  titleKey: string
  excerptKey: string
  leadKey: string
  bodyOneKey: string
  quoteKey: string
  bodyTwoKey: string
}

export const JOURNAL_CATALOG: readonly [JournalArticle, ...JournalArticle[]] = [
  {
    slug: 'architecture-of-vertical-light',
    category: 'architecture',
    publishedDate: '2026.11.18',
    readingMinutes: 5,
    coverImage: '/images/hero-sanctuary.jpg',
    secondaryImage: '/images/stay-forest-loft.jpg',
    titleKey: 'journal.articles.louverLight.title',
    excerptKey: 'journal.articles.louverLight.excerpt',
    leadKey: 'journal.articles.louverLight.lead',
    bodyOneKey: 'journal.articles.louverLight.bodyOne',
    quoteKey: 'journal.articles.louverLight.quote',
    bodyTwoKey: 'journal.articles.louverLight.bodyTwo',
  },
  {
    slug: 'walking-above-the-cloudline',
    category: 'expedition',
    publishedDate: '2026.10.29',
    readingMinutes: 6,
    coverImage: '/images/exp-ridge-trail.jpg',
    secondaryImage: '/images/stay-cloud-pavilion.jpg',
    titleKey: 'journal.articles.cloudline.title',
    excerptKey: 'journal.articles.cloudline.excerpt',
    leadKey: 'journal.articles.cloudline.lead',
    bodyOneKey: 'journal.articles.cloudline.bodyOne',
    quoteKey: 'journal.articles.cloudline.quote',
    bodyTwoKey: 'journal.articles.cloudline.bodyTwo',
  },
  {
    slug: 'thermal-waters-in-mist',
    category: 'expedition',
    publishedDate: '2026.10.04',
    readingMinutes: 4,
    coverImage: '/images/exp-thermal-bath.jpg',
    secondaryImage: '/images/stay-ridge-villa.jpg',
    titleKey: 'journal.articles.thermalMist.title',
    excerptKey: 'journal.articles.thermalMist.excerpt',
    leadKey: 'journal.articles.thermalMist.lead',
    bodyOneKey: 'journal.articles.thermalMist.bodyOne',
    quoteKey: 'journal.articles.thermalMist.quote',
    bodyTwoKey: 'journal.articles.thermalMist.bodyTwo',
  },
  {
    slug: 'winter-hearth-and-alpine-harvest',
    category: 'architecture',
    publishedDate: '2026.09.16',
    readingMinutes: 5,
    coverImage: '/images/exp-alpine-dining.jpg',
    secondaryImage: '/images/season-winter-ridge.jpg',
    titleKey: 'journal.articles.winterHearth.title',
    excerptKey: 'journal.articles.winterHearth.excerpt',
    leadKey: 'journal.articles.winterHearth.lead',
    bodyOneKey: 'journal.articles.winterHearth.bodyOne',
    quoteKey: 'journal.articles.winterHearth.quote',
    bodyTwoKey: 'journal.articles.winterHearth.bodyTwo',
  },
]

export function findArticleBySlug(slug: string): JournalArticle | undefined {
  return JOURNAL_CATALOG.find((article) => article.slug === slug)
}
