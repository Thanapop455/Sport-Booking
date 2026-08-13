import { Router } from 'express'

import {
  getOperatingHours,
  getPublicBranch,
  listPublicBranches,
} from '../controllers/branchController.js'
import { listPublicBranchCourts } from '../controllers/courtController.js'

export const branchRouter = Router()

branchRouter.get('/', listPublicBranches)
branchRouter.get('/:branchId/operating-hours', getOperatingHours)
branchRouter.get('/:branchId/courts', listPublicBranchCourts)
branchRouter.get('/:branchId', getPublicBranch)
