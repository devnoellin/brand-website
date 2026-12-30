#!/usr/bin/env node
/**
 * 驗證雙語語系檔（zh-TW.ts 與 en-US.ts）100% Key 對齊與無未跳脫的裸 `@`。
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const zhPath = path.join(rootDir, 'src/core/i18n/locales/zh-TW.ts')
const enPath = path.join(rootDir, 'src/core/i18n/locales/en-US.ts')

function loadLocaleObject(filePath) {
  const source = fs.readFileSync(filePath, 'utf8')
  const expression = source
    .replace(/^\s*export\s+default\s+/m, '')
    .trim()
    .replace(/\s+as\s+const\s*;?\s*$/, '')
    .replace(/;?\s*$/, '')
  return new Function(`return (${expression})`)()
}

function flattenEntries(obj, prefix = '', result = new Map()) {
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      flattenEntries(value, fullKey, result)
    } else {
      result.set(fullKey, value)
    }
  }
  return result
}

function findUnescapedAtSymbols(localeName, entries) {
  const violations = []
  for (const [key, value] of entries.entries()) {
    if (typeof value !== 'string') {
      violations.push(`[${localeName}] ${key}: 值必須為字串`)
      continue
    }
    if (value.trim().length === 0) {
      violations.push(`[${localeName}] ${key}: 文案不可為空字串`)
      continue
    }
    const stripped = value.replace(/\{['"]@['"]\}/g, '')
    if (stripped.includes('@')) {
      violations.push(`[${localeName}] ${key}: 偵測到未跳脫 '@'，請改寫為 {'@'}`)
    }
  }
  return violations
}

const zhEntries = flattenEntries(loadLocaleObject(zhPath))
const enEntries = flattenEntries(loadLocaleObject(enPath))

const missingInEn = [...zhEntries.keys()].filter((key) => !enEntries.has(key))
const missingInZh = [...enEntries.keys()].filter((key) => !zhEntries.has(key))
const formatViolations = [
  ...findUnescapedAtSymbols('zh-TW', zhEntries),
  ...findUnescapedAtSymbols('en-US', enEntries),
]

if (missingInEn.length > 0 || missingInZh.length > 0 || formatViolations.length > 0) {
  console.error('\n❌ i18n 雙語對齊與語法驗證失敗！')
  if (missingInEn.length > 0) console.error(`   en-US.ts 缺少：${missingInEn.join(', ')}`)
  if (missingInZh.length > 0) console.error(`   zh-TW.ts 缺少：${missingInZh.join(', ')}`)
  for (const violation of formatViolations) console.error(`   ${violation}`)
  process.exit(1)
}

console.log(`✅ i18n 驗證通過：zh-TW 與 en-US 共 ${zhEntries.size} 個 key 100% 對齊。`)
