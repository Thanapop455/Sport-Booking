import 'dotenv/config'

const parsePort = (value) => {
  const port = Number.parseInt(value, 10)

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535')
  }

  return port
}

const parsePositiveInteger = (name, value, fallback) => {
  const parsed = Number.parseInt(value ?? String(fallback), 10)

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`${name} must be a positive integer`)
  }

  return parsed
}

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: parsePort(process.env.PORT ?? '4000'),
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',
  bookingHoldMinutes: parsePositiveInteger(
    'BOOKING_HOLD_MINUTES',
    process.env.BOOKING_HOLD_MINUTES,
    15,
  ),
  bookingExpirationIntervalMs: parsePositiveInteger(
    'BOOKING_EXPIRATION_INTERVAL_MS',
    process.env.BOOKING_EXPIRATION_INTERVAL_MS,
    60_000,
  ),
  checkInOpenMinutes: parsePositiveInteger(
    'CHECK_IN_OPEN_MINUTES',
    process.env.CHECK_IN_OPEN_MINUTES,
    30,
  ),
  checkInCloseMinutes: parsePositiveInteger(
    'CHECK_IN_CLOSE_MINUTES',
    process.env.CHECK_IN_CLOSE_MINUTES,
    30,
  ),
  paymentGateway: (process.env.PAYMENT_GATEWAY ?? 'MOCK').toUpperCase(),
  paymentWebhookSecret: process.env.PAYMENT_WEBHOOK_SECRET ?? '',
})
