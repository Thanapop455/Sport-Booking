import { Router } from 'express'

import {
  createSportType,
  deleteSportType,
  updateSportType,
} from '../controllers/sportTypeController.js'
import { adminCheck } from '../middlewares/adminCheck.js'
import { authCheck } from '../middlewares/authCheck.js'

export const adminSportTypeRouter = Router()

adminSportTypeRouter.use(authCheck, adminCheck)
adminSportTypeRouter.post('/', createSportType)
adminSportTypeRouter.patch('/:id', updateSportType)
adminSportTypeRouter.delete('/:id', deleteSportType)
