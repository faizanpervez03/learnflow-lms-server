import { Router } from "express"
import { getQuizById, submitQuiz } from "../controllers/quiz.controller.js"
import { authenticate } from "../middlewares/auth.middleware.js"
import { validate } from "../middlewares/validate.middleware.js"
import { submitQuizSchema } from "../validators/quiz.validator.js"

const router = Router()

router.get("/:quizId", authenticate, getQuizById)
router.post("/:quizId/submit", authenticate, validate(submitQuizSchema), submitQuiz)

export default router
