import jwt from 'jsonwebtoken'

import { prisma } from '../config/prisma.js'
import { AppError } from '../utils/AppError.js'
import { verifyAccessToken } from '../utils/jwt.js'

const getBearerToken = (authorizationHeader) => {
  if (!authorizationHeader) {
    throw new AppError(401, 'Authentication is required.', 'AUTHENTICATION_REQUIRED')
  }

  const [scheme, token, extra] = authorizationHeader.trim().split(/\s+/)

  if (scheme?.toLowerCase() !== 'bearer' || !token || extra) {
    throw new AppError(
      401,
      'Authorization header must use Bearer token format.',
      'INVALID_AUTHORIZATION_HEADER',
    )
  }

  return token
}

const verifyToken = (token) => {
  try {
    const payload = verifyAccessToken(token)

    if (
      typeof payload !== 'object' ||
      typeof payload.sub !== 'string' ||
      !payload.sub ||
      payload.type !== 'access'
    ) {
      throw new AppError(401, 'Access token is invalid.', 'INVALID_ACCESS_TOKEN')
    }

    return payload
  } catch (error) {
    if (error instanceof AppError) {
      throw error
    }

    if (error instanceof jwt.TokenExpiredError) {
      throw new AppError(401, 'Access token has expired.', 'ACCESS_TOKEN_EXPIRED')
    }

    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.NotBeforeError) {
      throw new AppError(401, 'Access token is invalid.', 'INVALID_ACCESS_TOKEN')
    }

    throw error
  }
}

export const authCheck = async (req, res, next) => {
  void res

  try {
    const token = getBearerToken(req.get('authorization'))
    const payload = verifyToken(token)
    const user = await prisma.user.findUnique({
      where: {
        id: payload.sub,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
      },
    })

    if (!user) {
      throw new AppError(401, 'Access token is invalid.', 'INVALID_ACCESS_TOKEN')
    }

    if (user.status !== 'ACTIVE') {
      throw new AppError(403, 'This account is not active.', 'ACCOUNT_NOT_ACTIVE')
    }

    req.user = user
    req.auth = {
      issuedAt: payload.iat ?? null,
      tokenId: payload.jti ?? null,
    }

    next()
  } catch (error) {
    next(error)
  }
}
