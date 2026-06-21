import { Router } from "express"
import { becomeInstructor, getUserProfile, getUsers, updateUserProfile } from "../controllers/user.controller.js"
import { USER_ROLES } from "../constants/index.js"
import { authenticate } from "../middlewares/auth.middleware.js"
import { authorizeRoles } from "../middlewares/role.middleware.js"

const router = Router()

router.get("/me", authenticate, getUserProfile)
router.patch("/me", authenticate, updateUserProfile)
router.get("/", authenticate, authorizeRoles(USER_ROLES.ADMIN), getUsers)
router.post("/become-instructor", authenticate, becomeInstructor)

export default router
