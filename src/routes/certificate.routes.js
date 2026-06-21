import { Router } from "express"
import { createCertificate, getMyCertificates } from "../controllers/certificate.controller.js"
import { authenticate } from "../middlewares/auth.middleware.js"

const router = Router()

router.get("/me", authenticate, getMyCertificates)
router.post("/courses/:courseId", authenticate, createCertificate)

export default router
