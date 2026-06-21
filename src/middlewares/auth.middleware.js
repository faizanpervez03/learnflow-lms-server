import { ApiError } from "../utils/apiError.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { verifyToken } from "../utils/generateToken.js"
import { User } from "../models/User.model.js"

export const authenticate = asyncHandler(async (req, res, next) => {
  const bearerToken = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.split(" ")[1]
    : null

  const token = bearerToken || req.cookies?.accessToken

  if (!token) {
    throw new ApiError(401, "Authentication required")
  }

  const payload = verifyToken(token)
  const user = await User.findById(payload.sub).select("-password -refreshToken")

  if (!user || !user.isActive) {
    throw new ApiError(401, "Invalid or expired authentication token")
  }

  req.user = user
  next()
})
