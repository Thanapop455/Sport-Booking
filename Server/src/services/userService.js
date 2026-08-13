import bcrypt from 'bcrypt'

import { prisma } from '../config/prisma.js'
import { AppError } from '../utils/AppError.js'
import { createAuditLog } from './auditService.js'
import {
  ensureObject,
  enumValue,
  optionalString,
  pagination,
  requiredId,
  requiredString,
} from '../utils/validation.js'

const USER_ROLES = ['CUSTOMER', 'STAFF', 'ADMIN']
const USER_STATUSES = ['ACTIVE', 'INACTIVE', 'SUSPENDED']
const SAFE_USER_SELECT = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  phone: true,
  role: true,
  status: true,
  createdAt: true,
  updatedAt: true,
}

export const getCurrentUser = (userId) =>
  prisma.user.findUnique({
    where: { id: userId },
    select: SAFE_USER_SELECT,
  })

export const listUsers = async (query) => {
  const { page, limit, skip } = pagination(query)
  const search = typeof query.search === 'string' ? query.search.trim() : ''
  const where = {
    ...(query.role ? { role: enumValue(query.role, USER_ROLES, 'Role', 'INVALID_ROLE') } : {}),
    ...(query.status
      ? { status: enumValue(query.status, USER_STATUSES, 'Status', 'INVALID_USER_STATUS') }
      : {}),
    ...(search
      ? {
          OR: [
            { email: { contains: search } },
            { firstName: { contains: search } },
            { lastName: { contains: search } },
          ],
        }
      : {}),
  }

  const [items, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: SAFE_USER_SELECT,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count({ where }),
  ])

  return { items, pagination: { page, limit, total } }
}

export const createStaffUser = async (input, actor, metadata) => {
  ensureObject(input)
  const email = requiredString(input.email, {
    field: 'Email',
    max: 191,
    code: 'INVALID_EMAIL',
  }).toLowerCase()
  const password = requiredString(input.password, {
    field: 'Password',
    min: 8,
    max: 72,
    code: 'INVALID_PASSWORD',
  })
  const firstName = requiredString(input.firstName, {
    field: 'First name',
    max: 100,
    code: 'INVALID_FIRST_NAME',
  })
  const lastName = requiredString(input.lastName, {
    field: 'Last name',
    max: 100,
    code: 'INVALID_LAST_NAME',
  })
  const phone = optionalString(input.phone, {
    field: 'Phone',
    max: 30,
    code: 'INVALID_PHONE',
  })
  const passwordHash = await bcrypt.hash(password, 12)

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email,
        passwordHash,
        firstName,
        lastName,
        phone,
        role: 'STAFF',
        status: 'ACTIVE',
      },
      select: SAFE_USER_SELECT,
    })

    await createAuditLog(tx, {
      userId: actor.id,
      action: 'USER_CREATE_STAFF',
      entityType: 'User',
      entityId: user.id,
      newValues: user,
      metadata,
    })

    return user
  })
}

export const updateUser = async (userId, input, actor, metadata) => {
  ensureObject(input)
  const id = requiredId(userId, 'User id')
  const existing = await prisma.user.findUnique({
    where: { id },
    select: SAFE_USER_SELECT,
  })

  if (!existing) {
    throw new AppError(404, 'User was not found.', 'USER_NOT_FOUND')
  }

  const data = {}
  if (Object.hasOwn(input, 'role')) {
    data.role = enumValue(input.role, USER_ROLES, 'Role', 'INVALID_ROLE')
  }
  if (Object.hasOwn(input, 'status')) {
    data.status = enumValue(
      input.status,
      USER_STATUSES,
      'Status',
      'INVALID_USER_STATUS',
    )
  }

  if (Object.keys(data).length === 0) {
    throw new AppError(400, 'Provide role or status to update.', 'EMPTY_USER_UPDATE')
  }

  if (id === actor.id && (data.role !== undefined || data.status !== undefined)) {
    throw new AppError(
      409,
      'Administrators cannot change their own role or status.',
      'ADMIN_SELF_UPDATE_DENIED',
    )
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.user.update({
      where: { id },
      data,
      select: SAFE_USER_SELECT,
    })

    if (existing.role === 'STAFF' && updated.role !== 'STAFF') {
      await tx.staffBranch.deleteMany({ where: { staffId: id } })
    }

    await createAuditLog(tx, {
      userId: actor.id,
      action: 'USER_UPDATE_ROLE_STATUS',
      entityType: 'User',
      entityId: id,
      oldValues: existing,
      newValues: updated,
      metadata,
    })

    return updated
  })
}

export const assignStaffToBranch = async (staffId, branchId, actor, metadata) => {
  const staff = await prisma.user.findUnique({
    where: { id: requiredId(staffId, 'Staff id') },
    select: { id: true, role: true, status: true },
  })

  if (!staff || staff.role !== 'STAFF') {
    throw new AppError(404, 'Active STAFF user was not found.', 'STAFF_NOT_FOUND')
  }

  if (staff.status !== 'ACTIVE') {
    throw new AppError(409, 'Staff account is not active.', 'STAFF_NOT_ACTIVE')
  }

  const branch = await prisma.branch.findUnique({
    where: { id: requiredId(branchId, 'Branch id') },
    select: { id: true, name: true },
  })

  if (!branch) {
    throw new AppError(404, 'Branch was not found.', 'BRANCH_NOT_FOUND')
  }

  return prisma.$transaction(async (tx) => {
    const assignment = await tx.staffBranch.upsert({
      where: { staffId_branchId: { staffId: staff.id, branchId: branch.id } },
      update: {},
      create: { staffId: staff.id, branchId: branch.id },
      include: {
        staff: { select: SAFE_USER_SELECT },
        branch: true,
      },
    })

    await createAuditLog(tx, {
      userId: actor.id,
      action: 'STAFF_BRANCH_ASSIGN',
      entityType: 'StaffBranch',
      entityId: `${staff.id}:${branch.id}`,
      newValues: { staffId: staff.id, branchId: branch.id },
      metadata,
    })

    return assignment
  })
}

export const removeStaffFromBranch = async (staffId, branchId, actor, metadata) => {
  const key = {
    staffId: requiredId(staffId, 'Staff id'),
    branchId: requiredId(branchId, 'Branch id'),
  }
  const existing = await prisma.staffBranch.findUnique({
    where: { staffId_branchId: key },
  })

  if (!existing) {
    throw new AppError(404, 'Staff assignment was not found.', 'STAFF_ASSIGNMENT_NOT_FOUND')
  }

  await prisma.$transaction(async (tx) => {
    await tx.staffBranch.delete({ where: { staffId_branchId: key } })
    await createAuditLog(tx, {
      userId: actor.id,
      action: 'STAFF_BRANCH_REMOVE',
      entityType: 'StaffBranch',
      entityId: `${key.staffId}:${key.branchId}`,
      oldValues: existing,
      metadata,
    })
  })
}

export const getStaffAssignments = (staffId) =>
  prisma.staffBranch.findMany({
    where: { staffId: requiredId(staffId, 'Staff id') },
    include: { branch: true },
    orderBy: { assignedAt: 'desc' },
  })

export const assertStaffBranchAccess = async (staffId, branchId, db = prisma) => {
  const assignment = await db.staffBranch.findUnique({
    where: {
      staffId_branchId: {
        staffId,
        branchId: requiredId(branchId, 'Branch id'),
      },
    },
  })

  if (!assignment) {
    throw new AppError(
      403,
      'You are not assigned to this branch.',
      'STAFF_BRANCH_ACCESS_DENIED',
    )
  }

  return assignment
}

export const listMyStaffBranches = (staffId) =>
  prisma.staffBranch.findMany({
    where: { staffId },
    include: { branch: true },
    orderBy: { branch: { name: 'asc' } },
  })
