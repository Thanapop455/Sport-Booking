import { Router } from 'express'

import {
  createBranch,
  createBranchUnavailablePeriod,
  deleteBranch,
  deleteBranchUnavailablePeriod,
  getAdminBranch,
  listAdminBranches,
  listBranchUnavailablePeriods,
  setOperatingHour,
  updateBranch,
} from '../controllers/branchController.js'
import {
  createCourt,
  createCourtUnavailablePeriod,
  deleteCourt,
  deleteCourtUnavailablePeriod,
  getAdminCourt,
  listAdminBranchCourts,
  listCourtUnavailablePeriods,
  updateCourt,
} from '../controllers/courtController.js'
import {
  assignStaffToBranch,
  createStaffUser,
  getStaffAssignments,
  listUsers,
  removeStaffFromBranch,
  updateUser,
} from '../controllers/userController.js'
import { adminCheck } from '../middlewares/adminCheck.js'
import { authCheck } from '../middlewares/authCheck.js'

export const adminManagementRouter = Router()

adminManagementRouter.use(authCheck, adminCheck)

adminManagementRouter.get('/users', listUsers)
adminManagementRouter.post('/users/staff', createStaffUser)
adminManagementRouter.patch('/users/:userId', updateUser)
adminManagementRouter.get('/staff/:staffId/branches', getStaffAssignments)
adminManagementRouter.put(
  '/staff/:staffId/branches/:branchId',
  assignStaffToBranch,
)
adminManagementRouter.delete(
  '/staff/:staffId/branches/:branchId',
  removeStaffFromBranch,
)

adminManagementRouter.get('/branches', listAdminBranches)
adminManagementRouter.post('/branches', createBranch)
adminManagementRouter.get('/branches/:branchId', getAdminBranch)
adminManagementRouter.patch('/branches/:branchId', updateBranch)
adminManagementRouter.delete('/branches/:branchId', deleteBranch)
adminManagementRouter.put('/branches/:branchId/operating-hours', setOperatingHour)
adminManagementRouter.get(
  '/branches/:branchId/unavailable-periods',
  listBranchUnavailablePeriods,
)
adminManagementRouter.post(
  '/branches/:branchId/unavailable-periods',
  createBranchUnavailablePeriod,
)
adminManagementRouter.delete(
  '/branches/unavailable-periods/:periodId',
  deleteBranchUnavailablePeriod,
)

adminManagementRouter.post('/courts', createCourt)
adminManagementRouter.get('/courts/:courtId', getAdminCourt)
adminManagementRouter.patch('/courts/:courtId', updateCourt)
adminManagementRouter.delete('/courts/:courtId', deleteCourt)
adminManagementRouter.get('/branches/:branchId/courts', listAdminBranchCourts)
adminManagementRouter.get(
  '/courts/:courtId/unavailable-periods',
  listCourtUnavailablePeriods,
)
adminManagementRouter.post(
  '/courts/:courtId/unavailable-periods',
  createCourtUnavailablePeriod,
)
adminManagementRouter.delete(
  '/courts/unavailable-periods/:periodId',
  deleteCourtUnavailablePeriod,
)
