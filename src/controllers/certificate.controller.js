import { Certificate } from "../models/Certificate.model.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { issueCertificate } from "../services/certificate.service.js"

export const createCertificate = asyncHandler(async (req, res) => {
  const certificate = await issueCertificate({
    studentId: req.user._id,
    courseId: req.params.courseId,
  })

  res.status(201).json(new ApiResponse(201, certificate, "Certificate issued successfully"))
})

export const getMyCertificates = asyncHandler(async (req, res) => {
  const certificates = await Certificate.find({ student: req.user._id })
    .populate("course")
    .sort({ issuedAt: -1 })

  res.json(new ApiResponse(200, certificates, "Certificates fetched successfully"))
})
