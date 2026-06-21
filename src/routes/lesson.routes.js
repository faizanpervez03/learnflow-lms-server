import { Router } from "express"
import { createLesson, getCourseLessons, getLessonById } from "../controllers/lesson.controller.js"
import { USER_ROLES } from "../constants/index.js"
import { authenticate } from "../middlewares/auth.middleware.js"
import { authorizeRoles } from "../middlewares/role.middleware.js"

const router = Router()

router.get("/course/:courseId", getCourseLessons)
router.get("/:lessonId", getLessonById)
router.post("/course/:courseId", authenticate, authorizeRoles(USER_ROLES.INSTRUCTOR, USER_ROLES.ADMIN), createLesson)

export default router
