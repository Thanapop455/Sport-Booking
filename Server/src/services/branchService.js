import { prisma } from '../config/prisma.js'
import { AppError } from '../utils/AppError.js'
import {
  ensureObject,
  enumValue,
  isoDateTime,
  optionalString,
  pagination,
  requiredId,
  requiredString,
  slugify,
} from '../utils/validation.js'
import {
  formatClockTime,
  parseClockTime,
  validateTimezone,
} from '../utils/time.js'
import { createAuditLog } from './auditService.js'

const DAYS = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
]
const STATUSES = ['ACTIVE', 'INACTIVE']

const serializeHours = (hours) =>
  hours.map((item) => ({
    ...item,
    opensAt: formatClockTime(item.opensAt),
    closesAt: formatClockTime(item.closesAt),
    isClosed: !item.opensAt || !item.closesAt,
  }))

export const listBranches = async (query, { publicOnly = true } = {}) => {
  const { page, limit, skip } = pagination(query)
  const search = typeof query.search === 'string' ? query.search.trim() : ''
  const where = {
    ...(publicOnly ? { status: 'ACTIVE' } : {}),
    ...(!publicOnly && query.status
      ? { status: enumValue(query.status, STATUSES, 'Status', 'INVALID_BRANCH_STATUS') }
      : {}),
    ...(search ? { name: { contains: search } } : {}),
  }
  const [items, total] = await prisma.$transaction([
    prisma.branch.findMany({
      where,
      skip,
      take: limit,
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { courts: true } },
      },
    }),
    prisma.branch.count({ where }),
  ])

  return { items, pagination: { page, limit, total } }
}

export const getBranchById = async (branchId, { publicOnly = true } = {}) => {
  const branch = await prisma.branch.findFirst({
    where: {
      id: requiredId(branchId, 'Branch id'),
      ...(publicOnly ? { status: 'ACTIVE' } : {}),
    },
    include: {
      operatingHours: { orderBy: { dayOfWeek: 'asc' } },
      courts: {
        where: publicOnly ? { status: 'ACTIVE' } : {},
        include: { sportType: true },
        orderBy: { name: 'asc' },
      },
    },
  })

  if (!branch) {
    throw new AppError(404, 'Branch was not found.', 'BRANCH_NOT_FOUND')
  }

  return {
    ...branch,
    operatingHours: serializeHours(branch.operatingHours),
  }
}

export const createBranch = async (input, actor, metadata) => {
  ensureObject(input)
  const data = {
    name: requiredString(input.name, {
      field: 'Branch name',
      max: 150,
      code: 'INVALID_BRANCH_NAME',
    }),
    slug: slugify(input.slug ?? input.name),
    address: requiredString(input.address, {
      field: 'Address',
      max: 5000,
      code: 'INVALID_ADDRESS',
    }),
    phone: optionalString(input.phone, {
      field: 'Phone',
      max: 30,
      code: 'INVALID_PHONE',
    }),
    timezone: validateTimezone(input.timezone ?? 'Asia/Bangkok'),
    status: input.status
      ? enumValue(input.status, STATUSES, 'Status', 'INVALID_BRANCH_STATUS')
      : 'ACTIVE',
  }

  return prisma.$transaction(async (tx) => {
    const branch = await tx.branch.create({ data })
    await createAuditLog(tx, {
      userId: actor.id,
      action: 'BRANCH_CREATE',
      entityType: 'Branch',
      entityId: branch.id,
      newValues: branch,
      metadata,
    })
    return branch
  })
}

export const updateBranch = async (branchId, input, actor, metadata) => {
  ensureObject(input)
  const id = requiredId(branchId, 'Branch id')
  const existing = await prisma.branch.findUnique({ where: { id } })
  if (!existing) throw new AppError(404, 'Branch was not found.', 'BRANCH_NOT_FOUND')

  const data = {}
  if (Object.hasOwn(input, 'name')) {
    data.name = requiredString(input.name, {
      field: 'Branch name',
      max: 150,
      code: 'INVALID_BRANCH_NAME',
    })
  }
  if (Object.hasOwn(input, 'slug')) data.slug = slugify(input.slug)
  if (Object.hasOwn(input, 'address')) {
    data.address = requiredString(input.address, {
      field: 'Address',
      max: 5000,
      code: 'INVALID_ADDRESS',
    })
  }
  if (Object.hasOwn(input, 'phone')) {
    data.phone = optionalString(input.phone, { field: 'Phone', max: 30, code: 'INVALID_PHONE' })
  }
  if (Object.hasOwn(input, 'timezone')) data.timezone = validateTimezone(input.timezone)
  if (Object.hasOwn(input, 'status')) {
    data.status = enumValue(input.status, STATUSES, 'Status', 'INVALID_BRANCH_STATUS')
  }
  if (Object.keys(data).length === 0) {
    throw new AppError(400, 'No branch fields were provided.', 'EMPTY_BRANCH_UPDATE')
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.branch.update({ where: { id }, data })
    await createAuditLog(tx, {
      userId: actor.id,
      action: 'BRANCH_UPDATE',
      entityType: 'Branch',
      entityId: id,
      oldValues: existing,
      newValues: updated,
      metadata,
    })
    return updated
  })
}

export const deleteBranch = async (branchId, actor, metadata) => {
  const id = requiredId(branchId, 'Branch id')
  const existing = await prisma.branch.findUnique({
    where: { id },
    include: { _count: { select: { courts: true } } },
  })
  if (!existing) throw new AppError(404, 'Branch was not found.', 'BRANCH_NOT_FOUND')
  if (existing._count.courts > 0) {
    throw new AppError(409, 'Branch still contains courts.', 'BRANCH_IN_USE')
  }

  await prisma.$transaction(async (tx) => {
    await tx.branch.delete({ where: { id } })
    await createAuditLog(tx, {
      userId: actor.id,
      action: 'BRANCH_DELETE',
      entityType: 'Branch',
      entityId: id,
      oldValues: existing,
      metadata,
    })
  })
}

export const getOperatingHours = async (branchId) => {
  const id = requiredId(branchId, 'Branch id')
  const branch = await prisma.branch.findUnique({ where: { id }, select: { id: true } })
  if (!branch) throw new AppError(404, 'Branch was not found.', 'BRANCH_NOT_FOUND')
  const hours = await prisma.branchOperatingHour.findMany({
    where: { branchId: id },
    orderBy: { dayOfWeek: 'asc' },
  })
  return serializeHours(hours)
}

export const setOperatingHour = async (branchId, input, actor, metadata) => {
  ensureObject(input)
  const id = requiredId(branchId, 'Branch id')
  const dayOfWeek = enumValue(input.dayOfWeek, DAYS, 'Day of week', 'INVALID_DAY_OF_WEEK')
  const isClosed = input.isClosed === true
  const opensAt = isClosed ? null : parseClockTime(input.opensAt, 'opensAt')
  const closesAt = isClosed ? null : parseClockTime(input.closesAt, 'closesAt')

  if (!isClosed && closesAt <= opensAt) {
    throw new AppError(
      400,
      'closesAt must be later than opensAt. Overnight hours are not supported.',
      'INVALID_OPERATING_HOURS',
    )
  }

  const branch = await prisma.branch.findUnique({ where: { id }, select: { id: true } })
  if (!branch) throw new AppError(404, 'Branch was not found.', 'BRANCH_NOT_FOUND')

  return prisma.$transaction(async (tx) => {
    const previous = await tx.branchOperatingHour.findUnique({
      where: { branchId_dayOfWeek: { branchId: id, dayOfWeek } },
    })
    const result = await tx.branchOperatingHour.upsert({
      where: { branchId_dayOfWeek: { branchId: id, dayOfWeek } },
      update: { opensAt, closesAt },
      create: { branchId: id, dayOfWeek, opensAt, closesAt },
    })
    await createAuditLog(tx, {
      userId: actor.id,
      action: 'BRANCH_OPERATING_HOUR_SET',
      entityType: 'BranchOperatingHour',
      entityId: result.id,
      oldValues: previous,
      newValues: result,
      metadata,
    })
    return {
      ...result,
      opensAt: formatClockTime(result.opensAt),
      closesAt: formatClockTime(result.closesAt),
      isClosed: !result.opensAt || !result.closesAt,
    }
  })
}

export const listBranchUnavailablePeriods = (branchId) =>
  prisma.branchUnavailablePeriod.findMany({
    where: { branchId: requiredId(branchId, 'Branch id') },
    orderBy: { startAt: 'asc' },
  })

export const createBranchUnavailablePeriod = async (
  branchId,
  input,
  actor,
  metadata,
) => {
  ensureObject(input)
  const id = requiredId(branchId, 'Branch id')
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
  const branch = await prisma.branch.findUnique({ where: { id }, select: { id: true } })
  if (!branch) throw new AppError(404, 'Branch was not found.', 'BRANCH_NOT_FOUND')

  return prisma.$transaction(async (tx) => {
    const period = await tx.branchUnavailablePeriod.create({
      data: { branchId: id, startAt, endAt, reason, createdById: actor.id },
    })
    await createAuditLog(tx, {
      userId: actor.id,
      action: 'BRANCH_CLOSE_TEMPORARILY',
      entityType: 'BranchUnavailablePeriod',
      entityId: period.id,
      newValues: period,
      metadata,
    })
    return period
  })
}

export const deleteBranchUnavailablePeriod = async (periodId, actor, metadata) => {
  const id = requiredId(periodId, 'Unavailable period id')
  const existing = await prisma.branchUnavailablePeriod.findUnique({ where: { id } })
  if (!existing) {
    throw new AppError(404, 'Branch unavailable period was not found.', 'CLOSURE_NOT_FOUND')
  }
  await prisma.$transaction(async (tx) => {
    await tx.branchUnavailablePeriod.delete({ where: { id } })
    await createAuditLog(tx, {
      userId: actor.id,
      action: 'BRANCH_REOPEN_PERIOD',
      entityType: 'BranchUnavailablePeriod',
      entityId: id,
      oldValues: existing,
      metadata,
    })
  })
}
