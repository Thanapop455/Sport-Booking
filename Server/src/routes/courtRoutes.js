import { Router } from 'express'

import { getPublicCourt } from '../controllers/courtController.js'

export const courtRouter = Router()

courtRouter.get('/:courtId', getPublicCourt)
