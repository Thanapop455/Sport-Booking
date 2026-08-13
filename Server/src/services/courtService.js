import { prisma } from '../config/prisma.js'
import { AppError } from '../utils/AppError.js'
import {
  ensureObject,
  enumValue,
  isoDateTime,
  optionalString,
  positiveInteger,
  positiveNumber,
  requiredId,
  requiredString,
} from '../utils/validation.js'
import { createAuditLog } from './auditService.js'

const STATUSES = ['ACTIVE', 'INACTIVE', 'MAINTENANCE']

export const listBranchCourts = (branchId, { publicOnly = true } = {}) =>
  prisma.court.findMany({
    where: {
      branchId: requiredId(branchId, 'Branch id'),
      ...(publicOnly ? { status: 'ACTIVE', branch: { status: 'ACTIVE' } } : {}),
    },
    include: { sportType: true, branch: true },
    orderBy: { name: 'asc' },
  })

export const getCourtById = async (courtId, { publicOnly = true } = {}) => {
  const court = await prisma.court.findFirst({
    where: {
      id: requiredId(courtId, 'Court id'),
      ...(publicOnly ? { status: 'ACTIVE', branch: { status: 'ACTIVE' } } : {}),
    },
    include: { sportType: true, branch: true },
  })
  if (!court) throw new AppError(404, 'Court was not found.', 'COURT_NOT_FOUND')
  return court
}

export const createCourt = async (input, actor, metadata) => {
  ensureObject(input)
  const branchId = requiredId(input.branchId, 'Branch id')
  const sportTypeId = requiredId(input.sportTypeId, 'Sport type id')
  const [branch, sportType] = await Promise.all([
    prisma.branch.findUnique({ where: { id: branchId }, select: { id: true } }),
    prisma.sportType.findUnique({ where: { id: sportTypeId }, select: { id: true } }),
  ])
  if (!branch) throw new AppError(404, 'Branch was not found.', 'BRANCH_NOT_FOUND')
  if (!sportType) throw new AppError(404, 'Sport type was not found.', 'SPORT_TYPE_NOT_FOUND')

  const data = {
    branchId,
    sportTypeId,
    name: requiredString(input.name, {
      field: 'Court name',
      max: 100,
      code: 'INVALID_COURT_NAME',
    }),
    description: optionalString(input.description, {
      field: 'Description',
      max: 2000,
      code: 'INVALID_DESCRIPTION',
    }),
    pricePerHour: positiveNumber(input.pricePerHour, {
      field: 'Price per hour',
      max: 1_000_000,
      code: 'INVALID_PRICE',
    }).toFixed(2),
    slotMinutes: positiveInteger(input.slotMinutes ?? 60, {
      field: 'Slot minutes',
      min: 5,
      max: 240,
      code: 'INVALID_SLOT_MINUTES',
    }),
    status: input.status
      ? enumValue(input.status, STATUSES, 'Status', 'INVALID_COURT_STATUS')
      : 'ACTIVE',
  }

  return prisma.$transaction(async (tx) => {
    const court = await tx.court.create({ data, include: { branch: true, sportType: true } })
    await createAuditLog(tx, {
      userId: actor.id,
      action: 'COURT_CREATE',
      entityType: 'Court',
      entityId: court.id,
      newValues: court,
      metadata,
    })
    return court
  })
}

export const updateCourt = async (courtId, input, actor, metadata) => {
  ensureObject(input)
  const id = requiredId(courtId, 'Court id')
  const existing = await prisma.court.findUnique({ where: { id } })
  if (!existing) throw new AppError(404, 'Court was not found.', 'COURT_NOT_FOUND')

  const data = {}
  if (Object.hasOwn(input, 'name')) {
    data.name = requiredString(input.name, {
      field: 'Court name',
      max: 100,
      code: 'INVALID_COURT_NAME',
    })
  }
  if (Object.hasOwn(input, 'description')) {
    data.description = optionalString(input.description, {
      field: 'Description',
      max: 2000,
      code: 'INVALID_DESCRIPTION',
    })
  }
  if (Object.hasOwn(input, 'pricePerHour')) {
    data.pricePerHour = positiveNumber(input.pricePerHour, {
      field: 'Price per hour',
      max: 1_000_000,
      code: 'INVALID_PRICE',
    }).toFixed(2)
  }
  if (Object.hasOwn(input, 'slotMinutes')) {
    data.slotMinutes = positiveInteger(input.slotMinutes, {
      field: 'Slot minutes',
      min: 5,
      max: 240,
      code: 'INVALID_SLOT_MINUTES',
    })
  }
  if (Object.hasOwn(input, 'status')) {
    data.status = enumValue(input.status, STATUSES, 'Status', 'INVALID_COURT_STATUS')
  }
  if (Object.hasOwn(input, 'sportTypeId')) {
    const sportTypeId = requiredId(input.sportTypeId, 'Sport type id')
    const exists = await prisma.sportType.findUnique({ where: { id: sportTypeId } })
    if (!exists) throw new AppError(404, 'Sport type was not found.', 'SPORT_TYPE_NOT_FOUND')
    data.sportTypeId = sportTypeId
  }
  if (Object.keys(data).length === 0) {
    throw new AppError(400, 'No court fields were provided.', 'EMPTY_COURT_UPDATE')
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.court.update({
      where: { id },
      data,
      include: { branch: true, sportType: true },
    })
    await createAuditLog(tx, {
      userId: actor.id,
      action: 'COURT_UPDATE',
      entityType: 'Court',
      entityId: id,
      oldValues: existing,
      newValues: updated,
      metadata,
    })
    return updated
  })
}

export const deleteCourt = async (courtId, actor, metadata) => {
  const id = requiredId(courtId, 'Court id')
  const existing = await prisma.court.findUnique({
    where: { id },
    include: { _count: { select: { bookings: true } } },
  })
  if (!existing) throw new AppError(404, 'Court was not found.', 'COURT_NOT_FOUND')
  if (existing._count.bookings > 0) {
    throw new AppError(409, 'Court has booking history and cannot be deleted.', 'COURT_IN_USE')
  }
  await prisma.$transaction(async (tx) => {
    await tx.court.delete({ where: { id } })
    await createAuditLog(tx, {
      userId: actor.id,
      action: 'COURT_DELETE',
      entityType: 'Court',
      entityId: id,
      oldValues: existing,
      metadata,
    })
  })
}

export const listCourtUnavailablePeriods = (courtId) =>
  prisma.courtUnavailablePeriod.findMany({
    where: { courtId: requiredId(courtId, 'Court id') },
    orderBy: { startAt: 'asc' },
  })

export const createCourtUnavailablePeriod = async (courtId, input, actor, metadata) => {
  ensureObject(input)
  const id = requiredId(courtId, 'Court id')
  const startAt = isoDateTime(input.startAt, 'startAt')
  const endAt = isoDateTime(input.endAt, 'endAt')
  if (startAt >= endAt) {
    throw new AppError(400, 'startAt must be before endAt.', 'INVALID_UNAVAILABLE_PERIOD')
  }
  const reason = requiredString(input.reason, {
    field: 'Reason',
    max: 255,
    code: 'INVALID_CLOSURE_REASON',
  })
  const court = await prisma.court.findUnique({ where: { id }, select: { id: true } })
  if (!court) throw new AppError(404, 'Court was not found.', 'COURT_NOT_FOUND')

  return prisma.$transaction(async (tx) => {
    const period = await tx.courtUnavailablePeriod.create({
      data: { courtId: id, startAt, endAt, reason, createdById: actor.id },
    })
    await createAuditLog(tx, {
      userId: actor.id,
      action: 'COURT_CLOSE_TEMPORARILY',
      entityType: 'CourtUnavailablePeriod',
      entityId: period.id,
      newValues: period,
      metadata,
    })
    return period
  })
}

export const deleteCourtUnavailablePeriod = async (periodId, actor, metadata) => {
  const id = requiredId(periodId, 'Unavailable period id')
  const existing = await prisma.courtUnavailablePeriod.findUnique({ where: { id } })
  if (!existing) {
    throw new AppError(404, 'Court unavailable period was not found.', 'CLOSURE_NOT_FOUND')
  }
  await prisma.$transaction(async (tx) => {
    await tx.courtUnavailablePeriod.delete({ where: { id } })
    await createAuditLog(tx, {
      userId: actor.id,
      action: 'COURT_REOPEN_PERIOD',
      entityType: 'CourtUnavailablePeriod',
      entityId: id,
      oldValues: existing,
      metadata,
    })
  })
}
