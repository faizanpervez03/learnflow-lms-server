import { Router } from "express"
import { completeLesson, getMyProgress } from "../controllers/progress.controller.js"
import { authenticate } from "../middlewares/auth.middleware.js"

const router = Router()

router.get("/me", authenticate, getMyProgress)
router.post("/courses/:courseId/lessons/:lessonId/complete", authenticate, completeLesson)

export default router
