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

const ensureDB = () => {
  if (!isDBConnected()) throw new ApiError(503, "Database is not connected")
}

// Shared ownership guard — instructors can only touch their own courses, admins can touch any
const getOwnedCourseOr403 = async (courseId, user) => {
  const course = await Course.findById(courseId)
  if (!course) throw new ApiError(404, "Course not found")
  if (course.instructor.toString() !== user._id.toString() && user.role !== "admin") {
    throw new ApiError(403, "You do not have permission to modify this course")
  }
  return course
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
    "price-low-high": { "pricing.amount": 1 },
    "price-high-low": { "pricing.amount": -1 },
  }

  const skip = (page - 1) * limit
  const [courses, total] = await Promise.all([
    Course.find(filter).populate("instructor", "name avatar").sort(sortMap[sort]).skip(skip).limit(limit),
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

export const getMyCourses = asyncHandler(async (req, res) => {
  ensureDB()
  const courses = await Course.find({ instructor: req.user._id }).sort({ updatedAt: -1 })
  res.json(new ApiResponse(200, courses, "Your courses fetched successfully"))
})

export const getCourseById = asyncHandler(async (req, res) => {
  ensureDB()
  const course = await Course.findById(req.params.courseId).populate("instructor", "name avatar bio")
  if (!course) throw new ApiError(404, "Course not found")
  res.json(new ApiResponse(200, course, "Course fetched successfully"))
})

// STEP 1 — create the draft
export const createCourse = asyncHandler(async (req, res) => {
  ensureDB()
  const slug = `${createSlug(req.validated.body.title)}-${Date.now()}`

  const course = await Course.create({
    ...req.validated.body,
    slug,
    instructor: req.user._id,
    status: "draft",
  })

  res.status(201).json(new ApiResponse(201, course, "Course draft created"))
})

// STEP 1 (edit) — update basic info on an existing draft
export const updateBasicInfo = asyncHandler(async (req, res) => {
  ensureDB()
  const course = await getOwnedCourseOr403(req.params.courseId, req.user)

  Object.assign(course, req.validated.body)
  await course.save()

  res.json(new ApiResponse(200, course, "Basic info updated"))
})

// STEP 2 — replace curriculum (sections + lessons), each save normalizes order
export const updateCurriculum = asyncHandler(async (req, res) => {
  ensureDB()
  const course = await getOwnedCourseOr403(req.params.courseId, req.user)

  course.curriculum = req.validated.body.curriculum.map((section, sIdx) => ({
    ...section,
    order: sIdx,
    lessons: section.lessons.map((lesson, lIdx) => ({ ...lesson, order: lIdx })),
  }))
  await course.save()

  res.json(new ApiResponse(200, course, "Curriculum updated"))
})

// STEP 3 — pricing
export const updatePricing = asyncHandler(async (req, res) => {
  ensureDB()
  const course = await getOwnedCourseOr403(req.params.courseId, req.user)

  course.pricing = req.validated.body.pricing
  await course.save()

  res.json(new ApiResponse(200, course, "Pricing updated"))
})

// STEP 4 — readiness check + publish
export const publishCourse = asyncHandler(async (req, res) => {
  ensureDB()
  const course = await getOwnedCourseOr403(req.params.courseId, req.user)

  const missing = []
  if (!course.thumbnail) missing.push("Course thumbnail")
  if (!course.curriculum.length || course.curriculum.some((s) => s.lessons.length === 0)) {
    missing.push("At least one lesson per section")
  }
  if (course.pricing.type === "paid" && course.pricing.amount <= 0) {
    missing.push("A valid price for a paid course")
  }

  if (missing.length) {
    throw new ApiError(400, `Cannot publish — missing: ${missing.join(", ")}`)
  }

  course.status = "published"
  course.publishedAt = new Date()
  await course.save()

  res.json(new ApiResponse(200, course, "Course published successfully"))
})

export const deleteCourse = asyncHandler(async (req, res) => {
  ensureDB()
  const course = await getOwnedCourseOr403(req.params.courseId, req.user)
  await course.deleteOne()
  res.json(new ApiResponse(200, null, "Course deleted"))
})