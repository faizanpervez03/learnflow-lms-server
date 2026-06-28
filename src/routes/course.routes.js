import { Router } from "express"
import {
  createCourse,
  deleteCourse,
  getCourseById,
  getCourses,
  getMyCourses,
  publishCourse,
  updateBasicInfo,
  updateCurriculum,
  updatePricing,
} from "../controllers/course.controller.js"
import { USER_ROLES } from "../constants/index.js"
import { authenticate } from "../middlewares/auth.middleware.js"
import { authorizeRoles } from "../middlewares/role.middleware.js"
import { validate } from "../middlewares/validate.middleware.js"
import {
  courseIdParamSchema,
  courseListSchema,
  createCourseSchema,
  updateBasicInfoSchema,
  updateCurriculumSchema,
  updatePricingSchema,
} from "../validators/course.validator.js"

const router = Router()
const canManage = authorizeRoles(USER_ROLES.INSTRUCTOR, USER_ROLES.ADMIN)

router.get("/", validate(courseListSchema), getCourses)
router.get("/my-courses", authenticate, canManage, getMyCourses)
router.get("/:courseId", getCourseById)

router.post("/", authenticate, canManage, validate(createCourseSchema), createCourse)
router.patch("/:courseId/basic-info", authenticate, canManage, validate(updateBasicInfoSchema), updateBasicInfo)
router.put("/:courseId/curriculum", authenticate, canManage, validate(updateCurriculumSchema), updateCurriculum)
router.put("/:courseId/pricing", authenticate, canManage, validate(updatePricingSchema), updatePricing)
router.patch("/:courseId/publish", authenticate, canManage, validate(courseIdParamSchema), publishCourse)
router.delete("/:courseId", authenticate, canManage, validate(courseIdParamSchema), deleteCourse)

export default router