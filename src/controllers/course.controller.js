import { Course } from "../models/Course.model.js"
import { isDBConnected } from "../config/db.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

const createSlug = (title) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

export const getCourses = asyncHandler(async (req, res) => {
  const { search, category, level, page, limit, sort } = req.validated.query

  if (!isDBConnected()) {
    return res.json(
      new ApiResponse(200, [], "Database is not connected; client can use fallback courses", {
        page,
        limit,
        total: 0,
        totalPages: 0,
        databaseConnected: false,
      }),
    )
  }

  const filter = { status: "published" }

  if (category) filter.category = category
  if (level) filter.level = level
  if (search) filter.$text = { $search: search }

  const sortMap = {
    newest: { createdAt: -1 },
    "highest-rated": { averageRating: -1 },
    "price-low-high": { price: 1 },
    "price-high-low": { price: -1 },
  }

  const skip = (page - 1) * limit
  const [courses, total] = await Promise.all([
    Course.find(filter)
      .populate("instructor", "name avatar")
      .sort(sortMap[sort])
      .skip(skip)
      .limit(limit),
    Course.countDocuments(filter),
  ])

  res.json(
    new ApiResponse(200, courses, "Courses fetched successfully", {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    }),
  )
})

export const getCourseById = asyncHandler(async (req, res) => {
  if (!isDBConnected()) {
    throw new ApiError(503, "Database is not connected")
  }

  const course = await Course.findById(req.params.courseId).populate("instructor", "name avatar bio")

  if (!course) {
    throw new ApiError(404, "Course not found")
  }

  res.json(new ApiResponse(200, course, "Course fetched successfully"))
})

export const createCourse = asyncHandler(async (req, res) => {
  if (!isDBConnected()) {
    throw new ApiError(503, "Database is not connected")
  }

  const slug = `${createSlug(req.validated.body.title)}-${Date.now()}`

  const course = await Course.create({
    ...req.validated.body,
    slug,
    instructor: req.user._id,
  })

  res.status(201).json(new ApiResponse(201, course, "Course created successfully"))
})

export const publishCourse = asyncHandler(async (req, res) => {
  if (!isDBConnected()) {
    throw new ApiError(503, "Database is not connected")
  }

  const course = await Course.findByIdAndUpdate(
    req.params.courseId,
    { status: "published", publishedAt: new Date() },
    { new: true, runValidators: true },
  )

  if (!course) {
    throw new ApiError(404, "Course not found")
  }

  res.json(new ApiResponse(200, course, "Course published successfully"))
})
