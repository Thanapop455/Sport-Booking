import { DateTime, IANAZone } from 'luxon'

import { AppError } from './AppError.js'

const DAY_NAMES = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
]

export const validateTimezone = (timezone) => {
  if (typeof timezone !== 'string' || !IANAZone.isValidZone(timezone)) {
    throw new AppError(400, 'Timezone must be a valid IANA timezone.', 'INVALID_TIMEZONE')
  }

  return timezone
}

export const parseClockTime = (value, field) => {
  if (typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw new AppError(400, `${field} must use HH:mm format.`, 'INVALID_CLOCK_TIME')
  }

  return DateTime.fromFormat(value, 'HH:mm', { zone: 'UTC' }).toJSDate()
}

export const formatClockTime = (value) =>
  value ? DateTime.fromJSDate(value, { zone: 'UTC' }).toFormat('HH:mm') : null

export const clockMinutes = (value) => {
  const time = DateTime.fromJSDate(value, { zone: 'UTC' })
  return time.hour * 60 + time.minute
}

export const getOperatingDay = (date, timezone) =>
  DAY_NAMES[DateTime.fromJSDate(date, { zone: 'UTC' }).setZone(timezone).weekday - 1]

export const localDayRangeUtc = (date, timezone) => {
  validateTimezone(timezone)
  const start = DateTime.fromISO(date, { zone: timezone }).startOf('day')

  if (!start.isValid) {
    throw new AppError(400, 'Date is invalid.', 'INVALID_DATE')
  }

  return {
    start: start.toUTC().toJSDate(),
    end: start.plus({ days: 1 }).toUTC().toJSDate(),
  }
}

export const validateBookingTime = ({ startAt, endAt, timezone, slotMinutes, operatingHour }) => {
  validateTimezone(timezone)
  const localStart = DateTime.fromJSDate(startAt, { zone: 'UTC' }).setZone(timezone)
  const localEnd = DateTime.fromJSDate(endAt, { zone: 'UTC' }).setZone(timezone)

  if (startAt >= endAt) {
    throw new AppError(400, 'Start time must be before end time.', 'INVALID_BOOKING_TIME')
  }

  if (startAt <= new Date()) {
    throw new AppError(400, 'Booking must start in the future.', 'BOOKING_IN_THE_PAST')
  }

  if (!localStart.hasSame(localEnd.minus({ milliseconds: 1 }), 'day')) {
    throw new AppError(400, 'Booking must stay within one local day.', 'BOOKING_SPANS_DAYS')
  }

  const startMinute = localStart.hour * 60 + localStart.minute
  const endMinute = localEnd.hour * 60 + localEnd.minute
  const durationMinutes = Math.round(localEnd.diff(localStart, 'minutes').minutes)

  if (
    localStart.second !== 0 ||
    localStart.millisecond !== 0 ||
    localEnd.second !== 0 ||
    localEnd.millisecond !== 0 ||
    startMinute % slotMinutes !== 0 ||
    endMinute % slotMinutes !== 0 ||
    durationMinutes % slotMinutes !== 0
  ) {
    throw new AppError(
      400,
      `Booking times must align to ${slotMinutes}-minute slots.`,
      'INVALID_SLOT_INTERVAL',
    )
  }

  if (!operatingHour?.opensAt || !operatingHour?.closesAt) {
    throw new AppError(409, 'The branch is closed on this day.', 'BRANCH_CLOSED')
  }

  const opensAtMinute = clockMinutes(operatingHour.opensAt)
  const closesAtMinute = clockMinutes(operatingHour.closesAt)

  if (closesAtMinute <= opensAtMinute) {
    throw new AppError(
      500,
      'Overnight operating hours are not configured correctly.',
      'INVALID_OPERATING_HOURS',
    )
  }

  if (startMinute < opensAtMinute || endMinute > closesAtMinute) {
    throw new AppError(
      409,
      'Booking is outside branch operating hours.',
      'OUTSIDE_OPERATING_HOURS',
    )
  }

  return durationMinutes
}

export const generateSlots = (startAt, endAt, slotMinutes) => {
  const slots = []
  let cursor = DateTime.fromJSDate(startAt, { zone: 'UTC' })
  const end = DateTime.fromJSDate(endAt, { zone: 'UTC' })

  while (cursor < end) {
    const slotEnd = cursor.plus({ minutes: slotMinutes })
    slots.push({
      slotStart: cursor.toJSDate(),
      slotEnd: slotEnd.toJSDate(),
    })
    cursor = slotEnd
  }

  return slots
}
