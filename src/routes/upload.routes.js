import { Router } from "express"
import { uploadFile } from "../controllers/upload.controller.js"
import { USER_ROLES } from "../constants/index.js"
import { authenticate } from "../middlewares/auth.middleware.js"
import { authorizeRoles } from "../middlewares/role.middleware.js"
import { upload } from "../middlewares/upload.middleware.js"

const router = Router()

router.post(
  "/",
  authenticate,
  authorizeRoles(USER_ROLES.INSTRUCTOR, USER_ROLES.ADMIN),
  upload.single("file"),
  uploadFile,
)

export default router