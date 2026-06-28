import { Router } from "express"
import { loginUser, logoutUser, refreshAccessToken, registerUser } from "../controllers/auth.controller.js"
import { authenticate } from "../middlewares/auth.middleware.js"

const router = Router()

router.post("/register", registerUser)
router.post("/login", loginUser)
router.post("/refresh-token", refreshAccessToken)
router.post("/logout", authenticate, logoutUser)

export default router