import bcrypt from 'bcrypt'

import {
  Prisma,
  UserRole,
  UserStatus,
} from '../../generated/prisma/client.ts'
import { prisma } from '../config/prisma.js'
import { AppError } from '../utils/AppError.js'
import { createAccessToken } from '../utils/jwt.js'

const BCRYPT_SALT_ROUNDS = 12
const MIN_PASSWORD_LENGTH = 8
const MAX_PASSWORD_BYTES = 72
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DUMMY_PASSWORD_HASH =
  '$2b$12$C6UzMDM.H6dfI/f/IKcEe.etaFVoLQwpb.ZF3tfl0vnObHMkGTQnC'

const validateObjectInput = (input, message, code) => {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new AppError(400, message, code)
  }
}

const normalizeEmail = (email) => {
  if (typeof email !== 'string') {
    throw new AppError(400, 'Email is required.', 'INVALID_EMAIL')
  }

  const normalizedEmail = email.trim().toLowerCase()

  if (!EMAIL_PATTERN.test(normalizedEmail) || normalizedEmail.length > 191) {
    throw new AppError(400, 'Email format is invalid.', 'INVALID_EMAIL')
  }

  return normalizedEmail
}

const validatePassword = (password) => {
  if (typeof password !== 'string') {
    throw new AppError(400, 'Password is required.', 'INVALID_PASSWORD')
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new AppError(
      400,
      `Password must contain at least ${MIN_PASSWORD_LENGTH} characters.`,
      'INVALID_PASSWORD',
    )
  }

  if (Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES) {
    throw new AppError(
      400,
      `Password must not exceed ${MAX_PASSWORD_BYTES} bytes.`,
      'INVALID_PASSWORD',
    )
  }

  return password
}

const normalizeRequiredName = (value, fieldName) => {
  if (typeof value !== 'string' || !value.trim()) {
    throw new AppError(
      400,
      `${fieldName} is required.`,
      `INVALID_${fieldName.toUpperCase()}`,
    )
  }

  const normalizedValue = value.trim()

  if (normalizedValue.length > 100) {
    throw new AppError(
      400,
      `${fieldName} must not exceed 100 characters.`,
      `INVALID_${fieldName.toUpperCase()}`,
    )
  }

  return normalizedValue
}

const normalizePhone = (phone) => {
  if (phone === undefined || phone === null || phone === '') {
    return null
  }

  if (typeof phone !== 'string') {
    throw new AppError(400, 'Phone must be a string.', 'INVALID_PHONE')
  }

  const normalizedPhone = phone.trim()

  if (!normalizedPhone) {
    return null
  }

  if (normalizedPhone.length > 30) {
    throw new AppError(
      400,
      'Phone must not exceed 30 characters.',
      'INVALID_PHONE',
    )
  }

  return normalizedPhone
}

const getUniqueTarget = (error) => {
  const target = error.meta?.target

  if (Array.isArray(target)) {
    return target.join(',').toLowerCase()
  }

  return String(target ?? '').toLowerCase()
}

const handleUniqueConstraintError = (error) => {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') {
    throw error
  }

  const target = getUniqueTarget(error)

  if (target.includes('phone')) {
    throw new AppError(409, 'Phone is already registered.', 'PHONE_ALREADY_EXISTS')
  }

  if (target.includes('email')) {
    throw new AppError(409, 'Email is already registered.', 'EMAIL_ALREADY_EXISTS')
  }

  throw new AppError(409, 'User already exists.', 'USER_ALREADY_EXISTS')
}

export const registerCustomer = async (input) => {
  validateObjectInput(
    input,
    'Registration data must be an object.',
    'INVALID_REGISTRATION_DATA',
  )

  const email = normalizeEmail(input.email)
  const password = validatePassword(input.password)
  const firstName = normalizeRequiredName(input.firstName, 'firstName')
  const lastName = normalizeRequiredName(input.lastName, 'lastName')
  const phone = normalizePhone(input.phone)
  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS)

  try {
    return await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName,
        lastName,
        phone,
        role: UserRole.CUSTOMER,
        status: UserStatus.ACTIVE,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
      },
    })
  } catch (error) {
    handleUniqueConstraintError(error)
  }
}

export const loginUser = async (input) => {
  validateObjectInput(input, 'Login data must be an object.', 'INVALID_LOGIN_DATA')

  const email = normalizeEmail(input.email)

  if (typeof input.password !== 'string' || !input.password) {
    throw new AppError(400, 'Password is required.', 'INVALID_LOGIN_DATA')
  }

  if (Buffer.byteLength(input.password, 'utf8') > MAX_PASSWORD_BYTES) {
    throw new AppError(401, 'Email or password is incorrect.', 'INVALID_CREDENTIALS')
  }

  const user = await prisma.user.findUnique({
    where: {
      email,
    },
    select: {
      id: true,
      email: true,
      passwordHash: true,
      firstName: true,
      lastName: true,
      phone: true,
      role: true,
      status: true,
      createdAt: true,
    },
  })

  const passwordMatches = await bcrypt.compare(
    input.password,
    user?.passwordHash ?? DUMMY_PASSWORD_HASH,
  )

  if (!user || !passwordMatches) {
    throw new AppError(401, 'Email or password is incorrect.', 'INVALID_CREDENTIALS')
  }

  if (user.status !== UserStatus.ACTIVE) {
    throw new AppError(403, 'This account is not active.', 'ACCOUNT_NOT_ACTIVE')
  }

  const { passwordHash, ...safeUser } = user
  void passwordHash

  return {
    accessToken: createAccessToken(user.id),
    user: safeUser,
  }
}
