import { Prisma } from '../../generated/prisma/client.ts'

export const errorHandler = (error, req, res, next) => {
  void req

  if (res.headersSent) {
    return next(error)
  }

  let statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500
  let message = error.message
  let code = error.code

  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    statusCode = 400
    message = 'Request body contains invalid JSON.'
    code = 'INVALID_JSON'
  } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      statusCode = 409
      message = 'A record with these unique values already exists.'
      code = 'UNIQUE_CONSTRAINT_CONFLICT'
    } else if (error.code === 'P2025') {
      statusCode = 404
      message = 'The requested record was not found.'
      code = 'RECORD_NOT_FOUND'
    } else if (error.code === 'P2003') {
      statusCode = 409
      message = 'This record is still referenced by other data.'
      code = 'FOREIGN_KEY_CONFLICT'
    }
  }

  if (statusCode >= 500) {
    console.error(error)
  }

  return res.status(statusCode).json({
    message: statusCode >= 500 ? 'Internal server error.' : message,
    ...(statusCode < 500 && code ? { code } : {}),
  })
}
