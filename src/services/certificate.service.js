import crypto from "node:crypto"
import { Certificate } from "../models/Certificate.model.js"
import { Enrollment } from "../models/Enrollment.model.js"
import { ENROLLMENT_STATUSES } from "../constants/index.js"
import { ApiError } from "../utils/apiError.js"

export const issueCertificate = async ({ studentId, courseId }) => {
  const enrollment = await Enrollment.findOne({ student: studentId, course: courseId })

  if (!enrollment || enrollment.status !== ENROLLMENT_STATUSES.COMPLETED) {
    throw new ApiError(400, "Course must be completed before issuing a certificate")
  }

  const certificate = await Certificate.findOneAndUpdate(
    { student: studentId, course: courseId },
    {
      $setOnInsert: {
        student: studentId,
        course: courseId,
        certificateId: `LF-${crypto.randomUUID()}`,
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  ).populate("student course")

  return certificate
}
