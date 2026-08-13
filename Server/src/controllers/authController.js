import {
  loginUser as loginUserService,
  registerCustomer as registerCustomerService,
} from '../services/authService.js'
import { getCurrentUser } from '../services/userService.js'

export const registerCustomer = async (req, res) => {
  const user = await registerCustomerService(req.body)

  return res.status(201).json({
    data: user,
  })
}

export const loginUser = async (req, res) => {
  const result = await loginUserService(req.body)

  return res.status(200).json({
    data: result,
  })
}

export const getMe = async (req, res) => {
  const user = await getCurrentUser(req.user.id)
  res.status(200).json({ data: user })
}
