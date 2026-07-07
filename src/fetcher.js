const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function buildHeaders(apiKey) {
  const headers = { 'Content-Type': 'application/json' }
  if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`
  return headers
}

export async function fetchData(url, { apiKey = null, timeoutMs = 5000, maxRetries = 3 } = {}) {
  let lastError = null

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)

    try {
      const response = await fetch(url, {
        headers: buildHeaders(apiKey),
        signal: controller.signal,
      })

      clearTimeout(timer)

      if (!response.ok) {
        const body = await response.text().catch(() => '')
        return {
          ok: false,
          error: `HTTP ${response.status} ${response.statusText}${body ? `: ${body}` : ''}`,
        }
      }

      const data = await response.json().catch(() => null)
      if (data === null) {
        return { ok: false, error: 'Response body is not valid JSON' }
      }

      return { ok: true, data }

    } catch (err) {
      clearTimeout(timer)

      const isLastAttempt = attempt === maxRetries
      lastError = err.name === 'AbortError'
        ? `Request timed out after ${timeoutMs}ms`
        : err.message

      if (!isLastAttempt) {
        const backoffMs = 200 * 2 ** (attempt - 1)
        await sleep(backoffMs)
      }
    }
  }

  return { ok: false, error: `Failed after ${maxRetries} attempts: ${lastError}` }
}
