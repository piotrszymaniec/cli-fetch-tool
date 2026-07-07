import { fetchData } from '../src/fetcher.js'

// replace global fetch with a controllable mock
function mockFetch(impl) {
  global.fetch = impl
}

afterEach(() => {
  delete global.fetch
})

describe('fetchData — happy path', () => {
  test('returns ok:true with parsed JSON on 200', async () => {
    mockFetch(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ id: 1, name: 'Alice' }),
    }))

    const result = await fetchData('https://example.com/users/1')
    expect(result.ok).toBe(true)
    expect(result.data).toEqual({ id: 1, name: 'Alice' })
  })

  test('sends Authorization header when apiKey is provided', async () => {
    let capturedHeaders
    mockFetch(async (url, opts) => {
      capturedHeaders = opts.headers
      return { ok: true, status: 200, json: async () => ({}) }
    })

    await fetchData('https://example.com/data', { apiKey: 'secret-token' })
    expect(capturedHeaders['Authorization']).toBe('Bearer secret-token')
  })

  test('does not send Authorization header when no apiKey', async () => {
    let capturedHeaders
    mockFetch(async (url, opts) => {
      capturedHeaders = opts.headers
      return { ok: true, status: 200, json: async () => ({}) }
    })

    await fetchData('https://example.com/data')
    expect(capturedHeaders['Authorization']).toBeUndefined()
  })
})

describe('fetchData — HTTP errors', () => {
  test('returns ok:false with status message on 404', async () => {
    mockFetch(async () => ({
      ok: false,
      status: 404,
      statusText: 'Not Found',
      text: async () => '',
    }))

    const result = await fetchData('https://example.com/missing')
    expect(result.ok).toBe(false)
    expect(result.error).toContain('404')
  })

  test('returns ok:false with status message on 500', async () => {
    mockFetch(async () => ({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
      text: async () => 'server exploded',
    }))

    const result = await fetchData('https://example.com/boom')
    expect(result.ok).toBe(false)
    expect(result.error).toContain('500')
  })

  test('returns ok:false when response body is not valid JSON', async () => {
    mockFetch(async () => ({
      ok: true,
      status: 200,
      json: async () => { throw new SyntaxError('Unexpected token') },
    }))

    const result = await fetchData('https://example.com/bad-json')
    expect(result.ok).toBe(false)
    expect(result.error).toContain('not valid JSON')
  })
})

describe('fetchData — retry logic', () => {
  test('retries on network error and eventually fails', async () => {
    let callCount = 0
    mockFetch(async () => {
      callCount++
      throw new Error('Network error')
    })

    const result = await fetchData('https://example.com/flaky', { maxRetries: 3 })
    expect(result.ok).toBe(false)
    expect(callCount).toBe(3)
    expect(result.error).toContain('3 attempts')
  }, 10000)

  test('succeeds on second attempt after one failure', async () => {
    let callCount = 0
    mockFetch(async () => {
      callCount++
      if (callCount === 1) throw new Error('Network error')
      return { ok: true, status: 200, json: async () => ({ id: 42 }) }
    })

    const result = await fetchData('https://example.com/flaky', { maxRetries: 3 })
    expect(result.ok).toBe(true)
    expect(result.data).toEqual({ id: 42 })
    expect(callCount).toBe(2)
  }, 10000)

  test('does not retry on HTTP 4xx errors (not network failures)', async () => {
    let callCount = 0
    mockFetch(async () => {
      callCount++
      return { ok: false, status: 401, statusText: 'Unauthorized', text: async () => '' }
    })

    const result = await fetchData('https://example.com/protected', { maxRetries: 3 })
    expect(result.ok).toBe(false)
    expect(callCount).toBe(1)
  })
})

describe('fetchData — timeout', () => {
  test('returns ok:false when request times out', async () => {
    mockFetch(async (url, { signal }) => {
      return new Promise((_, reject) => {
        signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })))
      })
    })

    const result = await fetchData('https://example.com/slow', { timeoutMs: 50, maxRetries: 1 })
    expect(result.ok).toBe(false)
    expect(result.error).toContain('timed out')
  }, 5000)
})
