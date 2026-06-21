import { User } from "../models/User.model.js"
import { ApiError } from "../utils/apiError.js"
import { generateToken } from "../utils/generateToken.js"
import { TOKEN_TYPES } from "../constants/index.js"

const buildAuthPayload = async (user) => {
  const accessToken = generateToken({
    userId: user._id.toString(),
    role: user.role,
    type: TOKEN_TYPES.ACCESS,
  })

  const refreshToken = generateToken({
    userId: user._id.toString(),
    role: user.role,
    type: TOKEN_TYPES.REFRESH,
  })

  user.refreshToken = refreshToken
  await user.save({ validateBeforeSave: false })

  return {
    user: user.toObject({ versionKey: false }),
    accessToken,
    refreshToken,
  }
}

export const registerUser = async (payload) => {
  const existingUser = await User.findOne({ email: payload.email })

  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists")
  }

  const user = await User.create(payload)
  return buildAuthPayload(user)
}

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password +refreshToken")

  if (!user || !user.isActive) {
    throw new ApiError(401, "Invalid email or password")
  }

  const isPasswordValid = await user.comparePassword(password)

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password")
  }

  return buildAuthPayload(user)
}

export const logoutUser = async (userId) => {
  await User.findByIdAndUpdate(userId, { $unset: { refreshToken: 1 } })
}
