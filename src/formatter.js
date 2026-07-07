export function formatOutput(data, { format = 'pretty', maxDepth = 4 } = {}) {
  if (data === null || data === undefined) {
    return { ok: false, error: 'No data to format' }
  }

  try {
    if (format === 'pretty') {
      return { ok: true, output: JSON.stringify(data, null, 2) }
    }

    if (format === 'compact') {
      return { ok: true, output: JSON.stringify(data) }
    }

    if (format === 'table') {
      const rows = Array.isArray(data) ? data : [data]
      if (rows.length === 0) return { ok: true, output: '(empty)' }

      const keys = Object.keys(rows[0]).slice(0, 8)
      const colWidth = 20

      const header = keys.map((k) => k.padEnd(colWidth)).join(' | ')
      const divider = keys.map(() => '-'.repeat(colWidth)).join('-+-')
      const body = rows.slice(0, 50).map((row) =>
        keys.map((k) => row[k] && typeof row[k] === 'object' ? JSON.stringify(row[k]).slice(0, colWidth).padEnd(colWidth) : String(row[k] ?? '').slice(0, colWidth).padEnd(colWidth)).join(' | ')
      )

      return { ok: true, output: [header, divider, ...body].join('\n') }
    }

    return { ok: false, error: `Unknown format "${format}". Use: pretty, compact, table` }

  } catch (err) {
    return { ok: false, error: `Formatting failed: ${err.message}` }
  }
}
