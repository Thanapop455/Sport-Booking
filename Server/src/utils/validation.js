import { AppError } from './AppError.js'

export const ensureObject = (
  input,
  message = 'Request body must be an object.',
  code = 'INVALID_REQUEST_DATA',
) => {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new AppError(400, message, code)
  }

  return input
}

export const requiredString = (
  value,
  { field = 'Value', min = 1, max = 255, code = 'INVALID_STRING' } = {},
) => {
  if (typeof value !== 'string') {
    throw new AppError(400, `${field} is required.`, code)
  }

  const normalized = value.trim()

  if (normalized.length < min || normalized.length > max) {
    throw new AppError(
      400,
      `${field} must contain between ${min} and ${max} characters.`,
      code,
    )
  }

  return normalized
}

export const optionalString = (
  value,
  { field = 'Value', max = 2000, code = 'INVALID_STRING' } = {},
) => {
  if (value === undefined || value === null || value === '') {
    return null
  }

  if (typeof value !== 'string') {
    throw new AppError(400, `${field} must be a string.`, code)
  }

  const normalized = value.trim()

  if (normalized.length > max) {
    throw new AppError(400, `${field} must not exceed ${max} characters.`, code)
  }

  return normalized || null
}

export const requiredId = (value, field = 'Id') =>
  requiredString(value, {
    field,
    max: 191,
    code: `INVALID_${field.replace(/\s+/g, '_').toUpperCase()}`,
  })

export const enumValue = (value, allowedValues, field, code = 'INVALID_ENUM') => {
  if (typeof value !== 'string' || !allowedValues.includes(value)) {
    throw new AppError(
      400,
      `${field} must be one of: ${allowedValues.join(', ')}.`,
      code,
    )
  }

  return value
}

export const positiveNumber = (
  value,
  { field = 'Value', min = 0.01, max = Number.MAX_SAFE_INTEGER, code = 'INVALID_NUMBER' } = {},
) => {
  const parsed = typeof value === 'string' && value.trim() ? Number(value) : value

  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    throw new AppError(400, `${field} must be between ${min} and ${max}.`, code)
  }

  return parsed
}

export const positiveInteger = (
  value,
  { field = 'Value', min = 1, max = Number.MAX_SAFE_INTEGER, code = 'INVALID_INTEGER' } = {},
) => {
  const parsed = typeof value === 'string' && value.trim() ? Number(value) : value

  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    throw new AppError(400, `${field} must be an integer between ${min} and ${max}.`, code)
  }

  return parsed
}

export const isoDateTime = (value, field = 'Date/time') => {
  if (
    typeof value !== 'string' ||
    !/(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ||
    Number.isNaN(Date.parse(value))
  ) {
    throw new AppError(
      400,
      `${field} must be a valid ISO 8601 date/time with a timezone offset.`,
      'INVALID_DATE_TIME',
    )
  }

  return new Date(value)
}

export const dateOnly = (value, field = 'Date') => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new AppError(400, `${field} must use YYYY-MM-DD format.`, 'INVALID_DATE')
  }

  return value
}

export const pagination = (query) => {
  const page = Math.max(1, Number.parseInt(query.page ?? '1', 10) || 1)
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit ?? '20', 10) || 20))

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  }
}

export const slugify = (value) =>
  requiredString(value, { field: 'Slug', max: 150, code: 'INVALID_SLUG' })
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
