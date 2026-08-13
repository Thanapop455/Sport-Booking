import { Router } from 'express'

import {
  getAllSportTypes,
  getSportTypeById,
} from '../controllers/sportTypeController.js'

export const sportTypeRouter = Router()

sportTypeRouter.get('/', getAllSportTypes)
sportTypeRouter.get('/:id', getSportTypeById)
