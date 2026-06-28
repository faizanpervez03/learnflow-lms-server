import jwt from "jsonwebtoken"
import { env } from "../config/env.js"
import { User } from "../models/User.model.js"
import { ApiError } from "../utils/apiError.js"
import { asyncHandler } from "../utils/asyncHandler.js"

export const authenticate = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new ApiError(401, "Authentication token missing")
  }

  const token = authHeader.split(" ")[1]

  let decoded
  try {
    decoded = jwt.verify(token, env.jwt.accessSecret)
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      throw new ApiError(401, "jwt expired")
    }
    throw new ApiError(401, "Invalid authentication token")
  }

  const user = await User.findById(decoded.sub)
  if (!user) {
    throw new ApiError(401, "User no longer exists")
  }

  req.user = user
  next()
})