import {
  createSportType as createSportTypeService,
  deleteSportType as deleteSportTypeService,
  getAllSportTypes as getAllSportTypesService,
  getSportTypeById as getSportTypeByIdService,
  updateSportType as updateSportTypeService,
} from '../services/sportTypeService.js'

export const getAllSportTypes = async (req, res) => {
  void req
  const sportTypes = await getAllSportTypesService()

  res.status(200).json({
    data: sportTypes,
  })
}

export const getSportTypeById = async (req, res) => {
  const sportType = await getSportTypeByIdService(req.params.id)

  res.status(200).json({
    data: sportType,
  })
}

export const createSportType = async (req, res) => {
  const sportType = await createSportTypeService(req.body)

  res.status(201).json({
    data: sportType,
  })
}

export const updateSportType = async (req, res) => {
  const sportType = await updateSportTypeService(req.params.id, req.body)

  res.status(200).json({
    data: sportType,
  })
}

export const deleteSportType = async (req, res) => {
  await deleteSportTypeService(req.params.id)
  res.status(204).send()
}
