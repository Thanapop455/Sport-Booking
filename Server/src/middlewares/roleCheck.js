import { AppError } from '../utils/AppError.js'

export const roleCheck = (...allowedRoles) => (req, res, next) => {
  void res

  if (!req.user) {
    return next(
      new AppError(401, 'Authentication is required.', 'AUTHENTICATION_REQUIRED'),
    )
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(
      new AppError(403, 'You do not have permission for this action.', 'FORBIDDEN'),
    )
  }

  return next()
}
