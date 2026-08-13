import {
  createBranch as createBranchService,
  createBranchUnavailablePeriod as createBranchUnavailablePeriodService,
  deleteBranch as deleteBranchService,
  deleteBranchUnavailablePeriod as deleteBranchUnavailablePeriodService,
  getBranchById as getBranchByIdService,
  getOperatingHours as getOperatingHoursService,
  listBranches as listBranchesService,
  listBranchUnavailablePeriods as listBranchUnavailablePeriodsService,
  setOperatingHour as setOperatingHourService,
  updateBranch as updateBranchService,
} from '../services/branchService.js'
import { getRequestMetadata } from '../utils/request.js'

export const listPublicBranches = async (req, res) => {
  const result = await listBranchesService(req.query)
  res.status(200).json({ data: result.items, pagination: result.pagination })
}

export const getPublicBranch = async (req, res) => {
  const branch = await getBranchByIdService(req.params.branchId)
  res.status(200).json({ data: branch })
}

export const listAdminBranches = async (req, res) => {
  const result = await listBranchesService(req.query, { publicOnly: false })
  res.status(200).json({ data: result.items, pagination: result.pagination })
}

export const getAdminBranch = async (req, res) => {
  const branch = await getBranchByIdService(req.params.branchId, { publicOnly: false })
  res.status(200).json({ data: branch })
}

export const createBranch = async (req, res) => {
  const branch = await createBranchService(req.body, req.user, getRequestMetadata(req))
  res.status(201).json({ data: branch })
}

export const updateBranch = async (req, res) => {
  const branch = await updateBranchService(
    req.params.branchId,
    req.body,
    req.user,
    getRequestMetadata(req),
  )
  res.status(200).json({ data: branch })
}

export const deleteBranch = async (req, res) => {
  await deleteBranchService(req.params.branchId, req.user, getRequestMetadata(req))
  res.status(204).send()
}

export const getOperatingHours = async (req, res) => {
  const hours = await getOperatingHoursService(req.params.branchId)
  res.status(200).json({ data: hours })
}

export const setOperatingHour = async (req, res) => {
  const hour = await setOperatingHourService(
    req.params.branchId,
    req.body,
    req.user,
    getRequestMetadata(req),
  )
  res.status(200).json({ data: hour })
}

export const listBranchUnavailablePeriods = async (req, res) => {
  const periods = await listBranchUnavailablePeriodsService(req.params.branchId)
  res.status(200).json({ data: periods })
}

export const createBranchUnavailablePeriod = async (req, res) => {
  const period = await createBranchUnavailablePeriodService(
    req.params.branchId,
    req.body,
    req.user,
    getRequestMetadata(req),
  )
  res.status(201).json({ data: period })
}

export const deleteBranchUnavailablePeriod = async (req, res) => {
  await deleteBranchUnavailablePeriodService(
    req.params.periodId,
    req.user,
    getRequestMetadata(req),
  )
  res.status(204).send()
}
