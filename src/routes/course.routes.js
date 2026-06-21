import { Router } from "express"
import { createCourse, getCourseById, getCourses, publishCourse } from "../controllers/course.controller.js"
import { USER_ROLES } from "../constants/index.js"
import { authenticate } from "../middlewares/auth.middleware.js"
import { authorizeRoles } from "../middlewares/role.middleware.js"
import { validate } from "../middlewares/validate.middleware.js"
import { courseListSchema, createCourseSchema } from "../validators/course.validator.js"

const router = Router()

router.get("/", validate(courseListSchema), getCourses)
router.get("/:courseId", getCourseById)
router.post("/", authenticate, authorizeRoles(USER_ROLES.INSTRUCTOR, USER_ROLES.ADMIN), validate(createCourseSchema), createCourse)
router.patch("/:courseId/publish", authenticate, authorizeRoles(USER_ROLES.INSTRUCTOR, USER_ROLES.ADMIN), publishCourse)

export default router
