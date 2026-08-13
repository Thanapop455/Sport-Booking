import { prisma } from '../config/prisma.js'
import { pagination } from '../utils/validation.js'

const toJson = (value) => {
  if (value === undefined || value === null) {
    return null
  }

  return JSON.parse(JSON.stringify(value))
}

export const createAuditLog = (
  db,
  { userId, action, entityType, entityId, oldValues, newValues, metadata = {} },
) =>
  db.auditLog.create({
    data: {
      userId: userId ?? null,
      action,
      entityType,
      entityId,
      oldValues: toJson(oldValues),
      newValues: toJson(newValues),
      ipAddress: metadata.ipAddress ?? null,
      userAgent: metadata.userAgent ?? null,
    },
  })

export const listAuditLogs = async (query) => {
  const { page, limit, skip } = pagination(query)
  const where = {
    ...(query.userId ? { userId: query.userId } : {}),
    ...(query.action ? { action: query.action } : {}),
    ...(query.entityType ? { entityType: query.entityType } : {}),
  }

  const [items, total] = await prisma.$transaction([
    prisma.auditLog.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
      },
    }),
    prisma.auditLog.count({ where }),
  ])

  return { items, pagination: { page, limit, total } }
}
