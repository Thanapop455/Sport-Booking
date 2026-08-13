import { Prisma } from '../../generated/prisma/client.ts'

import { prisma } from '../config/prisma.js'
import { AppError } from '../utils/AppError.js'

const validateId = (id) => {
  if (typeof id !== 'string' || !id.trim()) {
    throw new AppError(400, 'Sport type id is required.', 'INVALID_SPORT_TYPE_ID')
  }

  return id.trim()
}

const validateName = (name) => {
  if (typeof name !== 'string' || !name.trim()) {
    throw new AppError(400, 'Sport type name is required.', 'INVALID_SPORT_TYPE_NAME')
  }

  const normalizedName = name.trim()

  if (normalizedName.length > 100) {
    throw new AppError(
      400,
      'Sport type name must not exceed 100 characters.',
      'INVALID_SPORT_TYPE_NAME',
    )
  }

  return normalizedName
}

const validateDescription = (description) => {
  if (description === undefined || description === null || description === '') {
    return null
  }

  if (typeof description !== 'string') {
    throw new AppError(
      400,
      'Sport type description must be a string.',
      'INVALID_SPORT_TYPE_DESCRIPTION',
    )
  }

  const normalizedDescription = description.trim()

  if (normalizedDescription.length > 2000) {
    throw new AppError(
      400,
      'Sport type description must not exceed 2,000 characters.',
      'INVALID_SPORT_TYPE_DESCRIPTION',
    )
  }

  return normalizedDescription || null
}

const isKnownPrismaError = (error, code) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code

const throwDuplicateNameError = () => {
  throw new AppError(
    409,
    'A sport type with this name already exists.',
    'SPORT_TYPE_NAME_CONFLICT',
  )
}

const throwNotFoundError = () => {
  throw new AppError(404, 'Sport type was not found.', 'SPORT_TYPE_NOT_FOUND')
}

export const getAllSportTypes = () =>
  prisma.sportType.findMany({
    orderBy: {
      name: 'asc',
    },
  })

export const getSportTypeById = async (id) => {
  const sportType = await prisma.sportType.findUnique({
    where: {
      id: validateId(id),
    },
  })

  if (!sportType) {
    throwNotFoundError()
  }

  return sportType
}

export const createSportType = async ({ name, description }) => {
  try {
    return await prisma.sportType.create({
      data: {
        name: validateName(name),
        description: validateDescription(description),
      },
    })
  } catch (error) {
    if (isKnownPrismaError(error, 'P2002')) {
      throwDuplicateNameError()
    }

    throw error
  }
}

export const updateSportType = async (id, input) => {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new AppError(
      400,
      'Sport type update data must be an object.',
      'INVALID_SPORT_TYPE_UPDATE',
    )
  }

  const data = {}

  if (Object.hasOwn(input, 'name')) {
    data.name = validateName(input.name)
  }

  if (Object.hasOwn(input, 'description')) {
    data.description = validateDescription(input.description)
  }

  if (Object.keys(data).length === 0) {
    throw new AppError(
      400,
      'Provide name or description to update.',
      'EMPTY_SPORT_TYPE_UPDATE',
    )
  }

  try {
    return await prisma.sportType.update({
      where: {
        id: validateId(id),
      },
      data,
    })
  } catch (error) {
    if (isKnownPrismaError(error, 'P2002')) {
      throwDuplicateNameError()
    }

    if (isKnownPrismaError(error, 'P2025')) {
      throwNotFoundError()
    }

    throw error
  }
}

export const deleteSportType = async (id) => {
  try {
    await prisma.sportType.delete({
      where: {
        id: validateId(id),
      },
    })
  } catch (error) {
    if (isKnownPrismaError(error, 'P2025')) {
      throwNotFoundError()
    }

    if (isKnownPrismaError(error, 'P2003')) {
      throw new AppError(
        409,
        'This sport type cannot be deleted while courts are using it.',
        'SPORT_TYPE_IN_USE',
      )
    }

    throw error
  }
}
