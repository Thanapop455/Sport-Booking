import { AppError } from '../utils/AppError.js'

export const adminCheck = (req, res, next) => {
  void res

  if (!req.user) {
    return next(
      new AppError(401, 'Authentication is required.', 'AUTHENTICATION_REQUIRED'),
    )
  }

  if (req.user.role !== 'ADMIN') {
    return next(
      new AppError(403, 'ADMIN permission is required.', 'ADMIN_PERMISSION_REQUIRED'),
    )
  }

  return next()
}
