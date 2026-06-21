import { ApiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { getStudentProgress, markLessonCompleted } from "../services/progress.service.js"

export const getMyProgress = asyncHandler(async (req, res) => {
  const progress = await getStudentProgress(req.user._id)
  res.json(new ApiResponse(200, progress, "Progress fetched successfully"))
})

export const completeLesson = asyncHandler(async (req, res) => {
  const enrollment = await markLessonCompleted({
    studentId: req.user._id,
    courseId: req.params.courseId,
    lessonId: req.params.lessonId,
  })

  res.json(new ApiResponse(200, enrollment, "Lesson marked as completed"))
})
