#!/usr/bin/env node
/**
 * 一鍵執行所有機器 DoD 防線驗收。
 */

import { execSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const steps = [
  ['i18n 雙語對齊與語法檢查', 'node scripts/verify-i18n-sync.mjs'],
  ['紅線靜態掃描與行數上限', 'node scripts/verify-guardrails.mjs'],
  ['ESLint 靜態檢查', 'npm run lint'],
  ['TypeScript 型別檢查', 'npm run type-check'],
  ['Vitest 單元測試', 'npm run test:unit'],
  ['正式靜態打包', 'npm run build'],
]

for (const [label, command] of steps) {
  console.log(`\n▶ ${label}...`)
  execSync(command, { cwd: rootDir, stdio: 'inherit' })
}

console.log('\n🎉 所有機器 DoD 驗收關卡 100% 通過！')
