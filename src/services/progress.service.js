import { Course } from "../models/Course.model.js"
import { Enrollment } from "../models/Enrollment.model.js"
import { Lesson } from "../models/Lesson.model.js"
import { ENROLLMENT_STATUSES } from "../constants/index.js"
import { ApiError } from "../utils/apiError.js"

export const enrollInCourse = async ({ studentId, courseId }) => {
  const course = await Course.findById(courseId)

  if (!course) {
    throw new ApiError(404, "Course not found")
  }

  const enrollment = await Enrollment.findOneAndUpdate(
    { student: studentId, course: courseId },
    { $setOnInsert: { student: studentId, course: courseId } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  ).populate("course")

  await Course.findByIdAndUpdate(courseId, { $inc: { studentsCount: 1 } })

  return enrollment
}

export const markLessonCompleted = async ({ studentId, courseId, lessonId }) => {
  const lesson = await Lesson.findOne({ _id: lessonId, course: courseId })

  if (!lesson) {
    throw new ApiError(404, "Lesson not found")
  }

  const enrollment = await Enrollment.findOne({ student: studentId, course: courseId })

  if (!enrollment) {
    throw new ApiError(404, "Enrollment not found")
  }

  const alreadyCompleted = enrollment.completedLessons.some(
    (item) => item.lesson.toString() === lessonId,
  )

  if (!alreadyCompleted) {
    enrollment.completedLessons.push({ lesson: lessonId })
  }

  enrollment.lastAccessedLesson = lessonId

  const totalLessons = await Lesson.countDocuments({ course: courseId, isPublished: true })
  enrollment.progressPercent = totalLessons
    ? Math.round((enrollment.completedLessons.length / totalLessons) * 100)
    : 0

  if (enrollment.progressPercent >= 100) {
    enrollment.status = ENROLLMENT_STATUSES.COMPLETED
    enrollment.completedAt = new Date()
  }

  await enrollment.save()
  return enrollment
}

export const getStudentProgress = async (studentId) => {
  const enrollments = await Enrollment.find({ student: studentId })
    .populate("course")
    .populate("lastAccessedLesson")
    .sort({ updatedAt: -1 })

  const completed = enrollments.filter((item) => item.status === ENROLLMENT_STATUSES.COMPLETED)
  const inProgress = enrollments.filter((item) => item.status === ENROLLMENT_STATUSES.ACTIVE)
  const avgProgress = enrollments.length
    ? Math.round(enrollments.reduce((sum, item) => sum + item.progressPercent, 0) / enrollments.length)
    : 0

  return {
    stats: {
      totalEnrolled: enrollments.length,
      inProgress: inProgress.length,
      completed: completed.length,
      avgProgress,
    },
    continueLearning: inProgress[0] || null,
    enrollments,
  }
}
