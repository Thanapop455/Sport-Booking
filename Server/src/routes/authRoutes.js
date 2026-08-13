import { Router } from 'express'
import {
  getMe,
  loginUser,
  registerCustomer,
} from '../controllers/authController.js'
import { authCheck } from '../middlewares/authCheck.js'

export const authRouter = Router()

authRouter.post('/register', registerCustomer)
authRouter.post('/login', loginUser)
authRouter.get('/me', authCheck, getMe)
