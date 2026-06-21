import { Lesson } from "../models/Lesson.model.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

export const getCourseLessons = asyncHandler(async (req, res) => {
  const lessons = await Lesson.find({
    course: req.params.courseId,
    isPublished: true,
  }).sort({ order: 1 })

  res.json(new ApiResponse(200, lessons, "Lessons fetched successfully"))
})

export const getLessonById = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.lessonId).populate("course")

  if (!lesson) {
    throw new ApiError(404, "Lesson not found")
  }

  res.json(new ApiResponse(200, lesson, "Lesson fetched successfully"))
})

export const createLesson = asyncHandler(async (req, res) => {
  const lesson = await Lesson.create({
    ...req.body,
    course: req.params.courseId,
  })

  res.status(201).json(new ApiResponse(201, lesson, "Lesson created successfully"))
})
