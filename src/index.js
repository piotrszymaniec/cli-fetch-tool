#!/usr/bin/env node
import { loadConfig } from './config.js'
import { fetchData } from './fetcher.js'
import { formatOutput } from './formatter.js'

function parseArgs(argv) {
  const args = argv.slice(2)

  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    return { showHelp: true }
  }

  const path = args.find((a) => !a.startsWith('--'))
  const format = args.find((a) => a.startsWith('--format='))?.split('=')[1] ?? 'pretty'

  if (!path) {
    return { error: 'Missing required argument: <path>\nUsage: cli-fetch <path> [--format=pretty|compact|table]' }
  }

  return { path, format }
}

function printHelp() {
  console.log(`
cli-fetch — fetch and display REST API data

Usage:
  cli-fetch <path> [options]

Arguments:
  path              API path to fetch (e.g. /users/1)

Options:
  --format=<fmt>    Output format: pretty (default), compact, table
  --help, -h        Show this help

Examples:
  cli-fetch /users
  cli-fetch /posts/1 --format=compact
  cli-fetch /todos --format=table

Configuration:
  Copy .env.example to .env and set API_BASE_URL.
  `.trim())
}

async function main() {
  const parsed = parseArgs(process.argv)

  if (parsed.showHelp) {
    printHelp()
    process.exit(0)
  }

  if (parsed.error) {
    console.error(`Error: ${parsed.error}`)
    process.exit(1)
  }

  let config
  try {
    config = loadConfig()
  } catch (err) {
    console.error(`Config error: ${err.message}`)
    process.exit(1)
  }

  const url = `${config.apiBaseUrl}${parsed.path}`
  const result = await fetchData(url, {
    apiKey: config.apiKey,
    timeoutMs: config.timeoutMs,
    maxRetries: config.maxRetries,
  })

  if (!result.ok) {
    console.error(`Fetch error: ${result.error}`)
    process.exit(1)
  }

  const formatted = formatOutput(result.data, { format: parsed.format })

  if (!formatted.ok) {
    console.error(`Format error: ${formatted.error}`)
    process.exit(1)
  }

  console.log(formatted.output)
}

main()
