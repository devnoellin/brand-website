import type { App } from 'vue'

export interface RuntimeErrorRecord {
  timestamp: string
  source: 'vue' | 'unhandledrejection'
  message: string
  info?: string
}

const MAX_CAPTURED_ERRORS = 20
const capturedErrors: RuntimeErrorRecord[] = []

function normalizeErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return String(error)
}

function recordRuntimeError(record: RuntimeErrorRecord): void {
  if (capturedErrors.length >= MAX_CAPTURED_ERRORS) {
    capturedErrors.shift()
  }
  capturedErrors.push(record)
}

export function getCapturedRuntimeErrors(): readonly RuntimeErrorRecord[] {
  return capturedErrors
}

export function registerGlobalErrorHandlers(app: App): void {
  app.config.errorHandler = (error, _instance, info) => {
    recordRuntimeError({
      timestamp: new Date().toISOString(),
      source: 'vue',
      message: normalizeErrorMessage(error),
      info,
    })
  }

  window.addEventListener('unhandledrejection', (event) => {
    recordRuntimeError({
      timestamp: new Date().toISOString(),
      source: 'unhandledrejection',
      message: normalizeErrorMessage(event.reason),
    })
  })
}
