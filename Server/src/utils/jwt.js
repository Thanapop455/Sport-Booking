import jwt from 'jsonwebtoken'

export const getJwtConfig = () => {
  const secret = process.env.JWT_SECRET

  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('JWT_SECRET must contain at least 32 characters.')
  }

  return {
    secret,
    issuer: process.env.JWT_ISSUER ?? 'sport-booking-api',
    audience: process.env.JWT_AUDIENCE ?? 'sport-booking-client',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
  }
}

export const createAccessToken = (userId) => {
  const { secret, issuer, audience, accessExpiresIn } = getJwtConfig()

  return jwt.sign(
    {
      type: 'access',
    },
    secret,
    {
      algorithm: 'HS256',
      subject: userId,
      issuer,
      audience,
      expiresIn: accessExpiresIn,
    },
  )
}

export const verifyAccessToken = (token) => {
  const { secret, issuer, audience } = getJwtConfig()

  return jwt.verify(token, secret, {
    algorithms: ['HS256'],
    issuer,
    audience,
  })
}
