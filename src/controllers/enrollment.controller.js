import { Enrollment } from "../models/Enrollment.model.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { enrollInCourse } from "../services/progress.service.js"

export const enrollCourse = asyncHandler(async (req, res) => {
  const enrollment = await enrollInCourse({
    studentId: req.user._id,
    courseId: req.params.courseId,
  })

  res.status(201).json(new ApiResponse(201, enrollment, "Enrolled successfully"))
})

export const getMyEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate("course")
    .populate("lastAccessedLesson")
    .sort({ updatedAt: -1 })

  res.json(new ApiResponse(200, enrollments, "Enrollments fetched successfully"))
})
