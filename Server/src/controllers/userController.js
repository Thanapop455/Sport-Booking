import {
  assignStaffToBranch as assignStaffToBranchService,
  createStaffUser as createStaffUserService,
  getCurrentUser as getCurrentUserService,
  getStaffAssignments as getStaffAssignmentsService,
  listMyStaffBranches as listMyStaffBranchesService,
  listUsers as listUsersService,
  removeStaffFromBranch as removeStaffFromBranchService,
  updateUser as updateUserService,
} from '../services/userService.js'
import { getRequestMetadata } from '../utils/request.js'

export const getMe = async (req, res) => {
  const user = await getCurrentUserService(req.user.id)
  res.status(200).json({ data: user })
}

export const listUsers = async (req, res) => {
  const result = await listUsersService(req.query)
  res.status(200).json({ data: result.items, pagination: result.pagination })
}

export const createStaffUser = async (req, res) => {
  const user = await createStaffUserService(
    req.body,
    req.user,
    getRequestMetadata(req),
  )
  res.status(201).json({ data: user })
}

export const updateUser = async (req, res) => {
  const user = await updateUserService(
    req.params.userId,
    req.body,
    req.user,
    getRequestMetadata(req),
  )
  res.status(200).json({ data: user })
}

export const assignStaffToBranch = async (req, res) => {
  const assignment = await assignStaffToBranchService(
    req.params.staffId,
    req.params.branchId,
    req.user,
    getRequestMetadata(req),
  )
  res.status(201).json({ data: assignment })
}

export const removeStaffFromBranch = async (req, res) => {
  await removeStaffFromBranchService(
    req.params.staffId,
    req.params.branchId,
    req.user,
    getRequestMetadata(req),
  )
  res.status(204).send()
}

export const getStaffAssignments = async (req, res) => {
  const assignments = await getStaffAssignmentsService(req.params.staffId)
  res.status(200).json({ data: assignments })
}

export const listMyStaffBranches = async (req, res) => {
  const branches = await listMyStaffBranchesService(req.user.id)
  res.status(200).json({ data: branches })
}
