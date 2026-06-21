import { Router } from "express"
import { bookMentor, getMentors } from "../controllers/mentor.controller.js"
import { authenticate } from "../middlewares/auth.middleware.js"

const router = Router()

router.get("/", getMentors)
router.post("/:mentorId/bookings", authenticate, bookMentor)

export default router
