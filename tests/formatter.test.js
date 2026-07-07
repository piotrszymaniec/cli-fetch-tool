import { formatOutput } from '../src/formatter.js'

describe('formatOutput — pretty (default)', () => {
  test('formats an object with indentation', () => {
    const result = formatOutput({ id: 1, name: 'Alice' })
    expect(result.ok).toBe(true)
    expect(result.output).toContain('"id": 1')
    expect(result.output).toContain('"name": "Alice"')
  })

  test('formats an array', () => {
    const result = formatOutput([1, 2, 3])
    expect(result.ok).toBe(true)
    expect(result.output).toBe('[\n  1,\n  2,\n  3\n]')
  })
})

describe('formatOutput — compact', () => {
  test('returns minified JSON', () => {
    const result = formatOutput({ id: 1 }, { format: 'compact' })
    expect(result.ok).toBe(true)
    expect(result.output).toBe('{"id":1}')
  })
})

describe('formatOutput — table', () => {
  test('renders headers and rows for array of objects', () => {
    const data = [
      { id: 1, name: 'Alice' },
      { id: 2, name: 'Bob' },
    ]
    const result = formatOutput(data, { format: 'table' })
    expect(result.ok).toBe(true)
    expect(result.output).toContain('id')
    expect(result.output).toContain('name')
    expect(result.output).toContain('Alice')
    expect(result.output).toContain('Bob')
  })

  test('wraps a single object in a row', () => {
    const result = formatOutput({ id: 7, name: 'Carol' }, { format: 'table' })
    expect(result.ok).toBe(true)
    expect(result.output).toContain('Carol')
  })

  test('returns (empty) for empty array', () => {
    const result = formatOutput([], { format: 'table' })
    expect(result.ok).toBe(true)
    expect(result.output).toBe('(empty)')
  })
})

describe('formatOutput - values as nested objects gets flattened to readable string', () => {
  test('nested objects in table do not show [object Object]', () => {
  const data = [{ id: 1, details: { age: 30, city: 'NY' } }]
  const result = formatOutput(data, { format: 'table' })
  expect(result.ok).toBe(true)
  expect(result.output).not.toContain('[object Object]')
  })
})

describe('formatOutput — error cases', () => {
  test('returns ok:false for null input', () => {
    const result = formatOutput(null)
    expect(result.ok).toBe(false)
    expect(result.error).toBeTruthy()
  })

  test('returns ok:false for undefined input', () => {
    const result = formatOutput(undefined)
    expect(result.ok).toBe(false)
  })

  test('returns ok:false for unknown format', () => {
    const result = formatOutput({ id: 1 }, { format: 'xml' })
    expect(result.ok).toBe(false)
    expect(result.error).toContain('xml')
  })

  test('returns ok:false when JSON.stringify throws', () => {
    const circular = {}
    circular.self = circular
    const result = formatOutput(circular)
    expect(result.ok).toBe(false)
    expect(result.error).toContain('Formatting failed')
  })

  test('handles null values in table without crashing', () => {
    const data = [{ id: 1, name: null }]
    const result = formatOutput(data, { format: 'table' })
    expect(result.ok).toBe(true)
    expect(result.output).not.toContain('[object Object]')
  })

})
