import {
  createCourt as createCourtService,
  createCourtUnavailablePeriod as createCourtUnavailablePeriodService,
  deleteCourt as deleteCourtService,
  deleteCourtUnavailablePeriod as deleteCourtUnavailablePeriodService,
  getCourtById as getCourtByIdService,
  listBranchCourts as listBranchCourtsService,
  listCourtUnavailablePeriods as listCourtUnavailablePeriodsService,
  updateCourt as updateCourtService,
} from '../services/courtService.js'
import { getRequestMetadata } from '../utils/request.js'

export const listPublicBranchCourts = async (req, res) => {
  const courts = await listBranchCourtsService(req.params.branchId)
  res.status(200).json({ data: courts })
}

export const getPublicCourt = async (req, res) => {
  const court = await getCourtByIdService(req.params.courtId)
  res.status(200).json({ data: court })
}

export const listAdminBranchCourts = async (req, res) => {
  const courts = await listBranchCourtsService(req.params.branchId, { publicOnly: false })
  res.status(200).json({ data: courts })
}

export const getAdminCourt = async (req, res) => {
  const court = await getCourtByIdService(req.params.courtId, { publicOnly: false })
  res.status(200).json({ data: court })
}

export const createCourt = async (req, res) => {
  const court = await createCourtService(req.body, req.user, getRequestMetadata(req))
  res.status(201).json({ data: court })
}

export const updateCourt = async (req, res) => {
  const court = await updateCourtService(
    req.params.courtId,
    req.body,
    req.user,
    getRequestMetadata(req),
  )
  res.status(200).json({ data: court })
}

export const deleteCourt = async (req, res) => {
  await deleteCourtService(req.params.courtId, req.user, getRequestMetadata(req))
  res.status(204).send()
}

export const listCourtUnavailablePeriods = async (req, res) => {
  const periods = await listCourtUnavailablePeriodsService(req.params.courtId)
  res.status(200).json({ data: periods })
}

export const createCourtUnavailablePeriod = async (req, res) => {
  const period = await createCourtUnavailablePeriodService(
    req.params.courtId,
    req.body,
    req.user,
    getRequestMetadata(req),
  )
  res.status(201).json({ data: period })
}

export const deleteCourtUnavailablePeriod = async (req, res) => {
  await deleteCourtUnavailablePeriodService(
    req.params.periodId,
    req.user,
    getRequestMetadata(req),
  )
  res.status(204).send()
}
