import { Router } from "express"
import { enrollCourse, getMyEnrollments } from "../controllers/enrollment.controller.js"
import { authenticate } from "../middlewares/auth.middleware.js"

const router = Router()

router.get("/me", authenticate, getMyEnrollments)
router.post("/courses/:courseId", authenticate, enrollCourse)

export default router
