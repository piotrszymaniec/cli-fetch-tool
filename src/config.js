import { readFileSync, existsSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

function loadEnvFile() {
  const envPath = resolve(__dirname, '..', '.env')
  if (!existsSync(envPath)) return

  const lines = readFileSync(envPath, 'utf-8').split('\n')
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIndex = trimmed.indexOf('=')
    if (eqIndex === -1) continue
    const key = trimmed.slice(0, eqIndex).trim()
    const value = trimmed.slice(eqIndex + 1).trim()
    if (key && !(key in process.env)) {
      process.env[key] = value
    }
  }
}

function requireEnv(key) {
  const value = process.env[key]
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${key}\n` +
      `Copy .env.example to .env and set a value for ${key}`
    )
  }
  return value
}

function optionalEnv(key, defaultValue) {
  return process.env[key] ?? defaultValue
}

export function loadConfig() {
  loadEnvFile()

  return {
    apiBaseUrl: requireEnv('API_BASE_URL'),
    apiKey: optionalEnv('API_KEY', null),
    timeoutMs: Number(optionalEnv('REQUEST_TIMEOUT_MS', '5000')),
    maxRetries: Number(optionalEnv('MAX_RETRIES', '3')),
  }
}
