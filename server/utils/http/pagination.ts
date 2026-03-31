export function buildPagination(page = 1, pageSize = 20, total = 0) {
  return { page, pageSize, total }
}

export function parsePositiveInt(value: unknown, fallback: number, max?: number) {
  const numericValue = Number.parseInt(String(value ?? ''), 10)

  if (!Number.isFinite(numericValue) || numericValue < 1) {
    return fallback
  }

  if (max) {
    return Math.min(numericValue, max)
  }

  return numericValue
}

export function getSingleQueryValue(value: unknown) {
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return String(value)
  }

  if (Array.isArray(value) && value.length > 0) {
    const firstValue = value[0]

    if (typeof firstValue === 'string' || typeof firstValue === 'number' || typeof firstValue === 'boolean') {
      return String(firstValue)
    }
  }

  return undefined
}

export function paginateItems<T>(items: T[], page = 1, pageSize = 20) {
  const start = (page - 1) * pageSize
  return items.slice(start, start + pageSize)
}
