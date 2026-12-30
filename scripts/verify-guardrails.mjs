#!/usr/bin/env node
/**
 * brand-website 全站紅線與公開版控安全靜態掃描。
 */

import { execSync } from 'node:child_process'
import fs from 'node:fs'
import { buildForbiddenRegex } from './load-forbidden-terms.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = path.join(rootDir, 'src')
const violations = []

function walkFiles(dir, extensions) {
  if (!fs.existsSync(dir)) return []
  const results = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', 'coverage'].includes(entry.name)) continue
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, extensions))
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      results.push(fullPath)
    }
  }
  return results
}

const rel = (p) => path.relative(rootDir, p)
const FORBIDDEN_HEX = /#(00D68F|FF4D6D|22D3EE|38BDF8)\b/i
const FORBIDDEN_BRAND_PREFIX = /\bgoogle-(blue|red|yellow|green)\b/i
const INVALID_TW_OPACITY = /(?:bg|text|border|ring|from|via|to|fill|stroke|shadow|divide|outline)-[a-z0-9-]+\/(12|18|22|28|32|38|42|48|52|58|62|68|72|78|82|88|92|98)\b/
const INLINE_LOCALE_CHECK = /(?:locale|currentLocale)(?:\.value)?\s*(?:===|!==)\s*['"](?:en-US|zh-TW)['"]/

for (const filePath of [...walkFiles(srcDir, ['.vue', '.ts', '.css']), path.join(rootDir, 'tailwind.config.ts')]) {
  if (!fs.existsSync(filePath)) continue
  const content = fs.readFileSync(filePath, 'utf8')
  const r = rel(filePath)
  if (FORBIDDEN_HEX.test(content)) violations.push(`[Color] ${r} 含已淘汰高飽和色碼`)
  if (FORBIDDEN_BRAND_PREFIX.test(content)) violations.push(`[Token] ${r} 含第三方品牌前綴`)
  if (INVALID_TW_OPACITY.test(content)) violations.push(`[Tailwind Opacity] ${r} 含 Tailwind v3 無效透明度簡寫（請改用 /[0.xx] 或 5 的倍數）`)
  if (/\bDEV MOCK\b/.test(content)) violations.push(`[Demo] ${r} 不得外露 DEV MOCK`)
  if ((r.endsWith('.vue') || r.endsWith('.ts')) && content.split('\n').length > 450) {
    violations.push(`[Line Budget] ${r} 超過 450 行上限（${content.split('\n').length} 行）`)
  }
  if (filePath.endsWith('.vue') && INLINE_LOCALE_CHECK.test(content)) {
    violations.push(
      `[Inline i18n] ${r} 禁止於 .vue 元件內寫 inline 語系判斷，請改用 src/core/i18n/ 提供的 t() / useI18n() / resolveLocalizedText() / tField()`
    )
  }
}

function extractScriptLines(filePath, content) {
  const allLines = content.split('\n')
  if (!filePath.endsWith('.vue')) {
    return allLines.map((text, idx) => ({ text, lineNumber: idx + 1 }))
  }
  const scriptLines = []
  let isInScript = false
  for (let idx = 0; idx < allLines.length; idx += 1) {
    const raw = allLines[idx]
    if (/^\s*<script\b/.test(raw)) {
      isInScript = true
      continue
    }
    if (/^\s*<\/script>/.test(raw)) {
      isInScript = false
      continue
    }
    if (isInScript) {
      scriptLines.push({ text: raw, lineNumber: idx + 1 })
    }
  }
  return scriptLines
}

const SINGLE_LINE_CONTROL_BLOCK = /\{\s*(?:return(?:\s+[^}\n]+)?|continue|break|throw(?:\s+[^}\n]+)?)\s*;?\s*\}/
const STANDALONE_DATA_VAR = /\b(?:const|let|var)\s+data\b(?!\s*:)/
const STANDALONE_DATA_PARAM = /(?:[(,])\s*data\s*(?:[:?=,)])/
const ALLOWED_DOM_REF_NAME = /(?:Ref|El|Node)$/
const ALLOWED_DOM_REF_TYPE = /\b(?:HTMLElement|HTMLCanvasElement|HTMLDivElement|HTMLInputElement|SVGElement)\b/
const VIEW_FORBIDDEN_STORE_MUTATOR =
  /\b\w+Store\.(?:set|toggle|clear|reset|open|close|update|select|add|remove|push|patch|mark|switch|step|start|stop|apply|prefill)[A-Z]\w*\s*\(/
const VIEW_FORBIDDEN_STORE_ASSIGN = /\b\w+Store(?:\.\w+)+\s*=(?!=)/
const STORE_FORBIDDEN_FUNCTION_DECL = /\bfunction\s+\w*\s*\(/
const STORE_FORBIDDEN_ARROW_ASSIGN =
  /\b(?:const|let|var)\s+\w+\s*(?::[^=]+)?=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$]\w*)\s*(?::[^=]+)?=>/
const STORE_FORBIDDEN_SIDE_EFFECT =
  /\b(localStorage|sessionStorage|window\.|document\.|setTimeout|setInterval|requestAnimationFrame|addEventListener|onMounted|watch\s*\(|fetch\s*\()/
const VIEW_FORBIDDEN_FUNCTION_DECL = /^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/gm
const VIEW_FORBIDDEN_ARROW_DECL = /^const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?\([^)]*\)\s*(?::[^=]+)?=>/gm
const VIEW_FORBIDDEN_CONTROL_FLOW = /\b(?:if|for|while)\s*\(/
const VIEW_FORBIDDEN_ASYNC = /\b(?:async|await)\b|\btry\s*\{|\bPromise\./
const VIEW_FORBIDDEN_GLOBAL_DOM =
  /\b(?:window|document)\.|(?:\bsetTimeout|\bsetInterval|\brequestAnimationFrame)\s*\(/

function stripCommentsAndStrings(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '')
    .replace(/'(?:\\.|[^'\\])*'/g, "''")
    .replace(/"(?:\\.|[^"\\])*"/g, '""')
    .replace(/`(?:\\.|[^`\\])*`/g, '``')
}

function extractTemplateContent(content) {
  const match = content.match(/<template\b[^>]*>([\s\S]*)<\/template>/i)
  if (!match) {
    return ''
  }
  return match[1].replace(/<!--[\s\S]*?-->/g, '')
}

for (const filePath of walkFiles(srcDir, ['.ts', '.vue'])) {
  const content = fs.readFileSync(filePath, 'utf8')
  const r = rel(filePath)
  const scriptLines = extractScriptLines(filePath, content)
  const normalizedRel = r.replace(/\\/g, '/')
  const isStateRestrictedComponent =
    (normalizedRel.startsWith('src/modules/') && normalizedRel.endsWith('View.vue')) ||
    (normalizedRel.startsWith('src/layouts/') && normalizedRel.endsWith('.vue')) ||
    normalizedRel.endsWith('Modal.vue') ||
    normalizedRel.endsWith('Drawer.vue') ||
    normalizedRel === 'src/App.vue'
  const isDeclarativeVue =
    (normalizedRel.startsWith('src/modules/') && normalizedRel.endsWith('.vue')) ||
    (normalizedRel.startsWith('src/layouts/') && normalizedRel.endsWith('.vue')) ||
    normalizedRel === 'src/App.vue'
  const isPureStoreFile =
    /^src\/(?:.+\/)?use[A-Z]\w*Store\.ts$/.test(normalizedRel) &&
    !normalizedRel.includes('/mocks/') &&
    !normalizedRel.includes('/__tests__/')
  let hasViewStoreMutatorViolation = false
  let hasViewStoreAssignViolation = false

  if (isPureStoreFile) {
    const cleanedStoreCode = stripCommentsAndStrings(content)
    if (STORE_FORBIDDEN_FUNCTION_DECL.test(cleanedStoreCode)) {
      violations.push(
        `[Pure Store] ${r} 嚴禁在 use*Store.ts 宣告 function，Store 僅允許純 ref / reactive / computed 狀態，所有修改請收斂至 use*Action.ts！`
      )
    }
    if (STORE_FORBIDDEN_ARROW_ASSIGN.test(cleanedStoreCode)) {
      violations.push(
        `[Pure Store] ${r} 嚴禁在 use*Store.ts 宣告箭頭函式變數，Store 僅允許純 ref / reactive / computed 狀態，所有修改請收斂至 use*Action.ts！`
      )
    }
    const sideEffectMatch = cleanedStoreCode.match(STORE_FORBIDDEN_SIDE_EFFECT)
    if (sideEffectMatch) {
      violations.push(
        `[Pure Store] ${r} 嚴禁在 use*Store.ts 使用副作用 API (${sideEffectMatch[1]})，請移至 use*Action.ts！`
      )
    }
  }

  for (const { text, lineNumber } of scriptLines) {
    const codeOnly = text.replace(/\/\/.*$/, '')
    if (!codeOnly.trim()) {
      continue
    }
    if (SINGLE_LINE_CONTROL_BLOCK.test(codeOnly)) {
      violations.push(`[Control Flow] ${r}:${lineNumber} 禁止單行控制區塊 { return / continue / break / throw }`)
    }
    if (STANDALONE_DATA_VAR.test(codeOnly) || (STANDALONE_DATA_PARAM.test(codeOnly) && !/\{\s*data\b/.test(codeOnly))) {
      violations.push(`[Naming] ${r}:${lineNumber} 禁止使用泛用變數或參數名稱 "data"`)
    }
    if (isDeclarativeVue) {
      if (VIEW_FORBIDDEN_STORE_MUTATOR.test(codeOnly)) {
        hasViewStoreMutatorViolation = true
      }
      if (VIEW_FORBIDDEN_STORE_ASSIGN.test(codeOnly)) {
        hasViewStoreAssignViolation = true
      }
    }
    if (isStateRestrictedComponent) {
      if (/\b(?:const|let)\s+[a-zA-Z0-9_$]+\s*=\s*reactive\s*[<(]/.test(codeOnly)) {
        violations.push(`[View State] ${r}:${lineNumber} View/Modal/Drawer 禁止私留 reactive() 業務狀態，請移入 Store`)
      }
      const refMatch = codeOnly.match(/\b(?:const|let)\s+([a-zA-Z0-9_$]+)\s*=\s*(?:shallowRef|ref)\s*(<[^>]+>)?\s*\(/)
      if (refMatch) {
        const varName = refMatch[1]
        const genericType = refMatch[2] ?? ''
        const isAllowedDomRef = ALLOWED_DOM_REF_NAME.test(varName) || ALLOWED_DOM_REF_TYPE.test(genericType)
        if (!isAllowedDomRef) {
          violations.push(`[View State] ${r}:${lineNumber} View/Modal/Drawer 禁止私留非 DOM 狀態 ref "${varName}"，請移入 Store`)
        }
      }
    }
  }

  if (isDeclarativeVue) {
    const scriptBody = scriptLines.map((entry) => entry.text).join('\n')
    const cleanedScriptBody = stripCommentsAndStrings(scriptBody)
    for (const pattern of [VIEW_FORBIDDEN_FUNCTION_DECL, VIEW_FORBIDDEN_ARROW_DECL]) {
      for (const match of scriptBody.matchAll(pattern)) {
        const fnName = match[1]
        violations.push(
          `[View Architecture] ${r} 禁止在 View 層宣告函式 (${fnName})，請一律收斂至 use*Action.ts 或模組 Composable！`
        )
      }
    }
    if (VIEW_FORBIDDEN_CONTROL_FLOW.test(cleanedScriptBody)) {
      violations.push(
        `[View Architecture] ${r} 禁止在 View 層撰寫條件分支或迴圈，請收斂至 use*Action.ts 或 Composable！`
      )
    }
    if (VIEW_FORBIDDEN_ASYNC.test(cleanedScriptBody)) {
      violations.push(
        `[View Architecture] ${r} 禁止在 View 層撰寫 async/await 或非同步編排，請收斂至 use*Action.ts 或 Composable！`
      )
    }
    if (VIEW_FORBIDDEN_GLOBAL_DOM.test(cleanedScriptBody)) {
      violations.push(
        `[View Architecture] ${r} 禁止在 View 層直接存取全域 DOM 或計時器，請收斂至 use*Action.ts 或 Composable！`
      )
    }
    const templateContent = extractTemplateContent(content)
    if (hasViewStoreMutatorViolation || VIEW_FORBIDDEN_STORE_MUTATOR.test(templateContent)) {
      violations.push(`[View Architecture] ${r} 禁止在 View 層直接呼叫 Store 修改方法，請一律透過 use*Action 協調！`)
    }
    if (hasViewStoreAssignViolation) {
      violations.push(`[View Architecture] ${r} 禁止在 View 層直接賦值修改 Store 屬性，請一律透過 use*Action 協調！`)
    }
  }
}

const FORBIDDEN_COPY = buildForbiddenRegex(['simulationCopy', 'uiCopy'], /(模擬|測試幣|水龍頭|沙龍|會話|測試帳號|Demo\s*帳號|Simulated|\bFaucet\b|\bDemo\b)/)

const HARDCODED_CJK_EXCLUDED_PREFIXES = [
  'src/core/i18n/',
  'src/core/data/',
  'src/mocks/',
]
const HARDCODED_CJK_REGEX = /[\u4e00-\u9fff]/
const ALLOWED_CJK_DIAGNOSTIC_REGEX = /\bconsole\.(?:warn|error|info)\s*\(/
const ALLOWED_CJK_TOKENS_REGEX = /'繁體中文'|"繁體中文"|'繁中'|"繁中"|>中<|\/至今\|Present\/i/g

function stripCommentsPreserveLines(source) {
  return source
    .replace(/<!--[\s\S]*?-->/g, (match) => match.replace(/[^\n]/g, ''))
    .replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, ''))
    .split('\n')
    .map((line) => line.replace(/(^|[^:])\/\/.*$/, '$1'))
}

for (const filePath of walkFiles(srcDir, ['.vue', '.ts'])) {
  const normalizedRel = rel(filePath).replace(/\\/g, '/')
  if (
    HARDCODED_CJK_EXCLUDED_PREFIXES.some((prefix) => normalizedRel.startsWith(prefix)) ||
    normalizedRel.includes('/__tests__/')
  ) {
    continue
  }
  const content = fs.readFileSync(filePath, 'utf8')
  const strippedLines = stripCommentsPreserveLines(content)
  strippedLines.forEach((line, idx) => {
    if (!HARDCODED_CJK_REGEX.test(line)) {
      return
    }
    if (ALLOWED_CJK_DIAGNOSTIC_REGEX.test(line)) {
      return
    }
    const residual = line.replace(ALLOWED_CJK_TOKENS_REGEX, '')
    if (HARDCODED_CJK_REGEX.test(residual)) {
      violations.push(`[i18n 硬編碼中文] ${normalizedRel}:${idx + 1} 出現未抽離至 i18n 的中文字串`)
    }
  })
}
for (const filePath of [...walkFiles(path.join(srcDir, 'core/i18n/locales'), ['.ts']), path.join(rootDir, 'index.html')]) {
  if (!fs.existsSync(filePath)) continue
  fs.readFileSync(filePath, 'utf8')
    .split('\n')
    .forEach((line, idx) => {
      const value = line.includes(':') ? line.slice(line.indexOf(':') + 1) : line
      const match = value.match(FORBIDDEN_COPY)
      if (match) violations.push(`[Product Realism] ${rel(filePath)}:${idx + 1} 含出戲字樣 '${match[0]}'`)
    })
}

const modulesDir = path.join(srcDir, 'modules')
const FORBIDDEN_SUBDIRS = new Set(['view', 'views', 'action', 'actions', 'store', 'stores', 'api', 'apis'])
const FORBIDDEN_UI_CONTAINER_DIRS = new Set([
  'page',
  'pages',
  'drawer',
  'drawers',
  'dialog',
  'dialogs',
  'modal',
  'modals',
  'form',
  'forms',
  'panel',
  'panels',
  'popup',
  'popups',
  'tab',
  'tabs',
  'lightbox',
])
const MAX_MODULE_FILES = 12

function countNonDotFiles(dir) {
  let total = 0
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      total += countNonDotFiles(fullPath)
    } else {
      total += 1
    }
  }
  return total
}

function checkCapabilityDirectory(capDir, displayPath) {
  const entries = fs.readdirSync(capDir, { withFileTypes: true })
  const directFiles = entries.filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
  const childDirs = entries.filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
  const storeFiles = directFiles.filter((entry) => /^use\w+(?:Store|State)\.ts$/.test(entry.name))

  if (storeFiles.length > 1) {
    violations.push(
      `[Capability Boundary] ${displayPath} 內宣告了 ${storeFiles.length} 顆 Store（${storeFiles.map((f) => f.name).join(', ')}），單一能力目錄僅允許 1 顆專屬 Store，請拆分為獨立能力子目錄`
    )
  }

  for (const child of childDirs) {
    if (FORBIDDEN_SUBDIRS.has(child.name.toLowerCase())) {
      violations.push(`[Module] ${displayPath}/${child.name} 禁止建立技術分層子資料夾，請改依業務能力切分`)
    }
    if (FORBIDDEN_UI_CONTAINER_DIRS.has(child.name.toLowerCase())) {
      violations.push(`[Module] ${displayPath}/${child.name} 禁止以 UI 容器形態命名能力目錄，請改採純業務能力名稱`)
    }
    if (child.name.endsWith('Module')) {
      violations.push(`[Module] ${displayPath}/${child.name} 禁止使用 *Module 後綴，請採純 Enterprise 語意命名`)
    }
  }
}

const specDocPath = path.join(rootDir, 'docs/SPEC.md')
if (fs.existsSync(specDocPath)) {
  const specContent = fs.readFileSync(specDocPath, 'utf8')
  if (!/(?:Capability Map|功能能力清冊)/.test(specContent)) {
    violations.push('[Capability Planning] docs/SPEC.md 必須先規劃「功能能力清冊（Capability Map）」再建立模組')
  }
}

if (fs.existsSync(modulesDir)) {
  for (const mod of fs.readdirSync(modulesDir, { withFileTypes: true })) {
    if (!mod.isDirectory()) continue
    if (mod.name === 'auth' || mod.name === 'authModule') violations.push(`[Module] 禁建 ${mod.name}`)
    if (mod.name.endsWith('Module')) {
      violations.push(
        `[Module] src/modules/${mod.name} 禁止使用 *Module 後綴，請改用純 Enterprise 語意命名（src/modules/<capability>/ 或 src/modules/<domain>/<capability>/）`
      )
    }
    if (FORBIDDEN_UI_CONTAINER_DIRS.has(mod.name.toLowerCase())) {
      violations.push(
        `[Module] src/modules/${mod.name} 禁止以 UI 容器形態命名能力目錄，請改採純業務能力名稱`
      )
    }
    const modDir = path.join(modulesDir, mod.name)
    const childDirs = fs
      .readdirSync(modDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))

    for (const child of childDirs) {
      if (FORBIDDEN_SUBDIRS.has(child.name.toLowerCase())) {
        violations.push(`[Module] src/modules/${mod.name}/${child.name} 禁止建立技術分層子資料夾`)
      }
      if (FORBIDDEN_UI_CONTAINER_DIRS.has(child.name.toLowerCase())) {
        violations.push(
          `[Module] src/modules/${mod.name}/${child.name} 禁止以 UI 容器形態命名能力目錄，請改採純業務能力名稱`
        )
      }
      if (child.name.endsWith('Module')) {
        violations.push(
          `[Module] src/modules/${mod.name}/${child.name} 禁止使用 *Module 後綴，請改用純 Enterprise 語意命名`
        )
      }
    }

    if (childDirs.length === 1) {
      violations.push(
        `[Module] src/modules/${mod.name} 僅含單一子目錄（${childDirs[0].name}），禁止無意義單層巢狀，請上提為單一能力模組 src/modules/${mod.name}/`
      )
    }

    if (childDirs.length === 0) {
      // 單一能力模組模式：src/modules/<capability>/
      const moduleFileCount = countNonDotFiles(modDir)
      if (moduleFileCount > MAX_MODULE_FILES) {
        violations.push(
          `[Module] src/modules/${mod.name} 共 ${moduleFileCount} 個檔案（硬上限 ${MAX_MODULE_FILES} 檔），請拆分為兩層能力樹 src/modules/<domain>/<capability>/`
        )
      }
      checkCapabilityDirectory(modDir, `src/modules/${mod.name}`)
    } else {
      // Enterprise 兩層能力樹模式：src/modules/<domain>/<capability>/
      for (const cap of childDirs) {
        if (FORBIDDEN_SUBDIRS.has(cap.name.toLowerCase())) continue
        const capPath = path.join(modDir, cap.name)
        const capFileCount = countNonDotFiles(capPath)
        if (capFileCount > MAX_MODULE_FILES) {
          violations.push(
            `[Module] src/modules/${mod.name}/${cap.name} 共 ${capFileCount} 個檔案（硬上限 ${MAX_MODULE_FILES} 檔），請再拆分獨立能力`
          )
        }
        checkCapabilityDirectory(capPath, `src/modules/${mod.name}/${cap.name}`)
      }
    }
  }
  for (const testFile of walkFiles(modulesDir, ['.spec.ts', '.test.ts'])) {
    violations.push(`[Module] 測試檔不可混入 src/modules/：${rel(testFile)}`)
  }
}

const FORBIDDEN_SECRET_PATTERNS = [
  { label: '私鑰內容', regex: /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/ },
  { label: 'AWS Access Key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { label: 'GitHub Token', regex: /\b(?:ghp_[0-9A-Za-z]{36}|github_pat_[0-9A-Za-z_]{20,})\b/ },
  { label: 'Google API Key', regex: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { label: 'Stripe Live Key', regex: /\bsk_live_[0-9A-Za-z]{16,}\b/ },
  { label: '本機個人路徑', regex: /(?:\/Users\/[A-Za-z0-9._-]+\/|C:\\Users\\[A-Za-z0-9._-]+\\)/ },
]

for (const filePath of [...walkFiles(path.join(rootDir, 'docs'), ['.md']), ...walkFiles(srcDir, ['.vue', '.ts', '.css']), path.join(rootDir, 'README.md')]) {
  if (!fs.existsSync(filePath)) continue
  const content = fs.readFileSync(filePath, 'utf8')
  const r = rel(filePath)
  for (const rule of FORBIDDEN_SECRET_PATTERNS) {
    if (rule.regex.test(content)) {
      violations.push(`[Public Repo Security] ${r} 偵測到疑似外洩項目：${rule.label}`)
    }
  }
}

try {
  const tracked = execSync('git ls-files', { cwd: rootDir, encoding: 'utf8' }).split('\n')
  const FORBIDDEN_TRACKED = /(?:^|\/)(?:\.env|\.env\.local|secrets\.json|\.DS_Store)$|\.(?:pem|key|pfx|p12)$/i
  for (const file of tracked) {
    if (file && FORBIDDEN_TRACKED.test(file)) {
      violations.push(`[Git Hygiene] 敏感或本機檔案不得納入版控：${file}`)
    }
  }
} catch {
  // 非 git 環境略過追蹤檢查
}

// [Hardening Guardrails] Frontend production security & TS config checks
{
  const __feRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..")
  const __indexHtmlPath = path.join(__feRoot, "index.html")
  if (fs.existsSync(__indexHtmlPath)) {
    const __indexHtml = fs.readFileSync(__indexHtmlPath, "utf8")
    if (!/<meta\s+name=["']referrer["']/i.test(__indexHtml)) {
      violations.push("[Frontend Security] index.html 缺少 <meta name=\"referrer\"> 安全宣告")
    }
  }
  const __nginxPath = path.join(__feRoot, "nginx.conf")
  if (fs.existsSync(__nginxPath)) {
    const __nginx = fs.readFileSync(__nginxPath, "utf8")
    if (!/server_tokens\s+off\s*;/.test(__nginx)) {
      violations.push("[Nginx Security] nginx.conf 缺少 server_tokens off;")
    }
    if (!/Content-Security-Policy/.test(__nginx)) {
      violations.push("[Nginx Security] nginx.conf 缺少 Content-Security-Policy 標頭")
    }
  }
  const __tsAppPath = fs.existsSync(path.join(__feRoot, "tsconfig.app.json"))
    ? path.join(__feRoot, "tsconfig.app.json")
    : path.join(__feRoot, "tsconfig.json")
  if (fs.existsSync(__tsAppPath)) {
    const __tsText = fs.readFileSync(__tsAppPath, "utf8")
    if (/"baseUrl"\s*:/.test(__tsText)) {
      violations.push("[TypeScript] tsconfig 不可保留 TS 6 棄用的 baseUrl 欄位")
    }
    if (!/"noUncheckedIndexedAccess"\s*:\s*true/.test(__tsText)) {
      violations.push("[TypeScript] tsconfig 必須開啟 noUncheckedIndexedAccess: true")
    }
  }
  const __walkTsVue = (dir) => {
    const out = []
    if (!fs.existsSync(dir)) return out
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name === "dist" || entry.name === "__tests__" || entry.name === "mocks") continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) out.push(...__walkTsVue(full))
      else if (entry.name.endsWith(".ts") || entry.name.endsWith(".vue")) out.push(full)
    }
    return out
  }
  for (const __f of __walkTsVue(path.join(__feRoot, "src"))) {
    const __src = fs.readFileSync(__f, "utf8")
    const __rel = path.relative(__feRoot, __f).replace(/\\/g, "/")
    if (/\.(?:innerHTML|outerHTML)\s*=|\bdocument\.write\s*\(/.test(__src)) {
      violations.push(`[DOM Security] ${__rel} 禁止使用危險 DOM Sink (innerHTML/outerHTML/document.write)`)
    }
        if (/(?:Action|Actions|Helpers)\.ts$/.test(path.basename(__f))) {
      const __noComments = __src
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\/\/.*$/gm, "")
      const __lcMatch = __noComments.match(/\b(onMounted|onUnmounted|onBeforeMount|onBeforeUnmount|onUpdated|onBeforeUpdate|onActivated|onDeactivated|onErrorCaptured|onRenderTracked|onRenderTriggered|onServerPrefetch)\b/)
      if (__lcMatch) {
        violations.push(`[Action Lifecycle] ${__rel} 嚴禁在 Action/Helper 層使用 Vue 生命週期 (${__lcMatch[1]})，請改由 View 層註冊並呼叫 Action 方法`)
      }
    }
        if (__rel.endsWith(".vue") && (/^src\/(?:modules|layouts)\//.test(__rel) || __rel === "src/App.vue")) {
      const __scriptMatch = __src.match(/<script[^>]*>([\s\S]*?)<\/script>/)
      if (__scriptMatch) {
        const __scriptClean = __scriptMatch[1]
          .replace(/\/\*[\s\S]*?\*\//g, "")
          .replace(/\/\/.*$/gm, "")
        if (/\b(?:watch|watchEffect)\s*\(/.test(__scriptClean)) {
          violations.push(`[View Declarative] ${__rel} 嚴禁在 View 層撰寫 watch/watchEffect，請移至 use*Action.ts`)
        }
        if (/\bbuild\w*Columns\s*\(/.test(__scriptClean)) {
          violations.push(`[View Declarative] ${__rel} 嚴禁在 View 層組裝表格欄位 (build*Columns)，請改由 use*Action.ts 提供`)
        }
        const __compMatches = __scriptClean.matchAll(/\bcomputed\s*(?:<[^>]+>)?\s*\(/g)
        for (const __cm of __compMatches) {
          let __depth = 1
          let __idx = __cm.index + __cm[0].length
          while (__idx < __scriptClean.length && __depth > 0) {
            if (__scriptClean[__idx] === "(") __depth += 1
            else if (__scriptClean[__idx] === ")") __depth -= 1
            __idx += 1
          }
          const __body = __scriptClean.slice(__cm.index, __idx)
          if (/\b[a-zA-Z0-9_$]+(?:Store|Action)\.|\b(?:router|route)\./.test(__body)) {
            violations.push(`[View Declarative] ${__rel} 嚴禁在 View 層的 computed 中引用 Store/Action/Router，純衍生請放 Store、組合計算請放 Action`)
            break
          }
        }
      }
    }
    if (/localStorage\.(?:setItem|getItem)\s*\([^)]*(?:access_?token|refresh_?token|auth_?token)/i.test(__src)) {
      violations.push(`[Auth Security] ${__rel} 嚴禁於 localStorage 讀寫 Auth Token，請採記憶體 AccessToken + HttpOnly Cookie`)
    }
  }

  // [Component Category] & [Component Boundary] Enterprise 共用元件分類與零業務耦合防線
  const __componentsDir = path.join(__feRoot, "src", "components")
  const __VALID_COMPONENT_CATEGORIES = new Set([
    "badge",
    "banner",
    "button",
    "card",
    "dialog",
    "icon",
    "input",
    "select",
    "state",
    "tab",
    "table",
    "toast",
    "visual",
  ])
  const __FORBIDDEN_COMPONENT_CATEGORIES = new Set(["ui", "common"])
  const __FORBIDDEN_COMPONENT_IMPORT =
    /(?:^|[\s;])(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g
  const __FORBIDDEN_COMPONENT_SPECIFIER =
    /^(?:vue-router(?:\/.*)?|@\/(?:modules|core\/router|core\/data|engine|core\/toast|core\/state|core\/stores|mocks)(?:\/.*)?|\.\.\/(?:.*\/)?(?:modules|core\/router|core\/data|engine|core\/toast|core\/state|core\/stores|mocks)(?:\/.*)?)$/

  if (fs.existsSync(__componentsDir)) {
    for (const __entry of fs.readdirSync(__componentsDir, { withFileTypes: true })) {
      if (__entry.name.startsWith(".")) continue
      if (!__entry.isDirectory()) {
        violations.push(`[Component Category] src/components/${__entry.name} 不可平攤於根目錄，請歸入標準控件分類子目錄`)
        continue
      }
      const __catLower = __entry.name.toLowerCase()
      if (__FORBIDDEN_COMPONENT_CATEGORIES.has(__catLower)) {
        violations.push(`[Component Category] src/components/${__entry.name} 禁止使用過時泛用分類 ui/common，請改採具體控件分類（如 dialog、button、visual）`)
        continue
      }
      if (!__VALID_COMPONENT_CATEGORIES.has(__catLower)) {
        violations.push(`[Component Category] src/components/${__entry.name} 非標準控件分類目錄（允許：${[...__VALID_COMPONENT_CATEGORIES].join(", ")}）`)
      }
      const __barrelPath = path.join(__componentsDir, __entry.name, "index.ts")
      if (fs.existsSync(__barrelPath)) {
        violations.push(`[Component Category] src/components/${__entry.name}/index.ts 禁止建立 barrel 匯出檔，請直接匯入 .vue 檔案`)
      }
    }

    for (const __compFile of __walkTsVue(__componentsDir)) {
      const __compRel = path.relative(__feRoot, __compFile).replace(/\\/g, "/")
      const __compRaw = fs.readFileSync(__compFile, "utf8")
      const __compCode = __compFile.endsWith(".vue")
        ? (__compRaw.match(/<script[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? "")
        : __compRaw
      const __compClean = __compCode.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "")
      for (const __m of __compClean.matchAll(__FORBIDDEN_COMPONENT_IMPORT)) {
        const __spec = __m[1] ?? __m[2] ?? ""
        if (__FORBIDDEN_COMPONENT_SPECIFIER.test(__spec)) {
          violations.push(`[Component Boundary] ${__compRel} 禁止引入業務/路由/引擎/狀態模組 "${__spec}"`)
        }
      }
    }
  }

  // [Core Boundary] 禁止於 src/core/ 放置業務 state/stores、Store/State/Action 或 __tests__
  const __coreDir = path.join(__feRoot, "src", "core")
  if (fs.existsSync(__coreDir)) {
    const __walkCore = (dir) => {
      for (const __entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (__entry.name.startsWith(".")) continue
        const __full = path.join(dir, __entry.name)
        const __rel = path.relative(__feRoot, __full).replace(/\\/g, "/")
        if (__entry.isDirectory()) {
          if (__rel === "src/core/state" || __rel === "src/core/stores") {
            violations.push(`[Core Boundary] ${__rel}/ 禁止於 src/core/ 建立 state/ 或 stores/ 目錄，請移至所屬模組或 layouts/`)
          }
          if (__entry.name === "__tests__") {
            violations.push(`[Core Boundary] ${__rel}/ 禁止於 src/core/ 混入 __tests__/ 目錄，請統一集中至 tests/`)
          }
          __walkCore(__full)
        } else if (/^use[A-Z]\w*(?:Store|State|Action)\.ts$/.test(__entry.name)) {
          violations.push(`[Core Boundary] ${__rel} 禁止於 src/core/ 放置 Store/State/Action 檔案，請移至所屬模組或 layouts/`)
        }
      }
    }
    __walkCore(__coreDir)
  }
}


for (const docPath of [path.join(rootDir, 'README.md'), ...(fs.existsSync(path.join(rootDir, 'docs')) ? walkFiles(path.join(rootDir, 'docs'), ['.md']) : [])]) {
  if (!fs.existsSync(docPath)) continue
  const docRel = path.relative(rootDir, docPath).replace(/\\/g, '/')
  fs.readFileSync(docPath, 'utf8').split('\n').forEach((line, idx) => {
    const m = line.match(buildForbiddenRegex('docsCopy', /(沙龍|契約|會話|容器部署|企業實戰案例)/))
    if (m) violations.push(`[Forbidden Copy] ${docRel}:${idx + 1} 含禁用詞 '${m[1]}'`)
  })
}

if (fs.existsSync(path.join(rootDir, 'src/__tests__'))) {
  violations.push('[Frontend Layout] 測試檔請統一置於 tests/，禁止保留 src/__tests__/')
}

if (violations.length > 0) {
  console.error('\n❌ 紅線掃描失敗：')
  for (const v of violations) console.error(`   - ${v}`)
  process.exit(1)
}

console.log('✅ brand-website 全站紅線與公開版控安全掃描通過。')
