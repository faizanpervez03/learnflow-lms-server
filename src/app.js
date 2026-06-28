import cookieParser from "cookie-parser"
import cors from "cors"
import express from "express"
import helmet from "helmet"
import morgan from "morgan"
import { env } from "./config/env.js"
import apiRoutes from "./routes/index.js"
import uploadRoutes from "./routes/upload.routes.js"
import { apiRateLimiter } from "./middlewares/rateLimiter.middleware.js"
import { errorMiddleware, notFoundMiddleware } from "./middlewares/error.middleware.js"
import { ApiResponse } from "./utils/apiResponse.js"

const app = express()

app.set("trust proxy", 1)

app.use(helmet())
app.use(cors({
  origin: env.clientOrigin,
  credentials: true,
}))
app.use(express.json({ limit: "1mb" }))
app.use(express.urlencoded({ extended: true, limit: "1mb" }))
app.use(cookieParser())
app.use(apiRateLimiter)

if (!env.isProduction) {
  app.use(morgan("dev"))
}

app.get("/", (req, res) => {
  res.json(new ApiResponse(200, {
    name: "LearnFlow API",
    status: "ok",
    version: "1.0.0",
    health: "/api/health",
  }, "Welcome to LearnFlow API"))
})

// All API routes MUST be mounted before notFoundMiddleware / errorMiddleware
app.use("/api", apiRoutes)
app.use("/api/uploads", uploadRoutes)

// These two must stay LAST — they catch anything not matched above
app.use(notFoundMiddleware)
app.use(errorMiddleware)

export default app