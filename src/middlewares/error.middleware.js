import mongoose from "mongoose"
import { ZodError } from "zod"
import { ApiError } from "../utils/apiError.js"
import { logger } from "../utils/logger.js"

export const notFoundMiddleware = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`))
}

export const errorMiddleware = (err, req, res, next) => {
  let error = err

  if (err instanceof ZodError) {
    error = new ApiError(400, "Validation failed", err.issues)
  }

  if (err instanceof mongoose.Error.ValidationError) {
    error = new ApiError(400, "Database validation failed", Object.values(err.errors))
  }

  if (err instanceof mongoose.Error.CastError) {
    error = new ApiError(400, `Invalid ${err.path}: ${err.value}`)
  }

  if (err?.code === 11000) {
    const fields = Object.keys(err.keyValue || {}).join(", ")
    error = new ApiError(409, `Duplicate value for field(s): ${fields}`)
  }

  const statusCode = error.statusCode || 500
  const message = error.message || "Internal server error"

  if (statusCode >= 500) {
    logger.error(message, {
      path: req.originalUrl,
      method: req.method,
      stack: error.stack,
    })
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: error.errors || [],
    stack: process.env.NODE_ENV === "production" ? undefined : error.stack,
  })
}
