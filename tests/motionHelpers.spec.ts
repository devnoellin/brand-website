import { describe, expect, it } from 'vitest'
import { splitTextToTokens } from '@/core/motion/useSplitReveal'
import { findStayBySlug, STAYS_CATALOG } from '@/core/data/staysCatalog'
import { findArticleBySlug, JOURNAL_CATALOG } from '@/core/data/journalCatalog'

describe('splitTextToTokens', () => {
  it('splits CJK sentences character by character while preserving punctuation', () => {
    const tokens = splitTextToTokens('走進群山。')

    expect(tokens.map((t) => t.text)).toEqual(['走', '進', '群', '山', '。'])
    expect(tokens.every((t) => !t.isWhitespace)).toBe(true)
  })

  it('splits English sentences by words and marks whitespace segments', () => {
    const tokens = splitTextToTokens('Above the clouds')

    expect(tokens.map((t) => t.text)).toEqual(['Above', ' ', 'the', ' ', 'clouds'])
    expect(tokens[1]?.isWhitespace).toBe(true)
    expect(tokens[0]?.isWhitespace).toBe(false)
  })

  it('returns empty array for empty string', () => {
    expect(splitTextToTokens('')).toEqual([])
  })
})

describe('Static domain catalogs', () => {
  it('resolves every stay by slug and keeps unique slugs', () => {
    const slugs = new Set(STAYS_CATALOG.map((item) => item.slug))

    expect(slugs.size).toBe(STAYS_CATALOG.length)
    for (const suite of STAYS_CATALOG) {
      expect(findStayBySlug(suite.slug)?.code).toBe(suite.code)
    }
  })

  it('resolves every journal article by slug', () => {
    for (const article of JOURNAL_CATALOG) {
      expect(findArticleBySlug(article.slug)?.publishedDate).toBe(article.publishedDate)
    }
  })
})
