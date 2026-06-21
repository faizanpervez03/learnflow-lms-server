import { Router } from "express"
import authRoutes from "./auth.routes.js"
import userRoutes from "./user.routes.js"
import courseRoutes from "./course.routes.js"
import lessonRoutes from "./lesson.routes.js"
import enrollmentRoutes from "./enrollment.routes.js"
import quizRoutes from "./quiz.routes.js"
import certificateRoutes from "./certificate.routes.js"
import mentorRoutes from "./mentor.routes.js"
import progressRoutes from "./progress.routes.js"
import { ApiResponse } from "../utils/apiResponse.js"

const router = Router()

router.get("/health", (req, res) => {
  res.json(
    new ApiResponse(200, {
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    }, "LearnFlow API is healthy"),
  )
})

router.use("/auth", authRoutes)
router.use("/users", userRoutes)
router.use("/courses", courseRoutes)
router.use("/lessons", lessonRoutes)
router.use("/enrollments", enrollmentRoutes)
router.use("/quizzes", quizRoutes)
router.use("/certificates", certificateRoutes)
router.use("/mentors", mentorRoutes)
router.use("/progress", progressRoutes)

export default router
