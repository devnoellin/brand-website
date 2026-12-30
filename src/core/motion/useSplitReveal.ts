/**
 * 輕量級逐詞／逐字切分輔助函式，兼顧英文單詞與中文單字逐格顯影。
 */

export interface SplitToken {
  id: string
  text: string
  isWhitespace: boolean
}

const CJK_PATTERN = /[\u3400-\u9FFF\uF900-\uFAFF]/

export function splitTextToTokens(input: string): SplitToken[] {
  if (!input) {
    return []
  }

  const hasCjk = CJK_PATTERN.test(input)

  if (hasCjk) {
    return Array.from(input).map((char, index) => ({
      id: `cjk-${index}`,
      text: char,
      isWhitespace: /\s/.test(char),
    }))
  }

  return input.split(/(\s+)/).map((segment, index) => ({
    id: `word-${index}`,
    text: segment,
    isWhitespace: /^\s+$/.test(segment),
  }))
}
