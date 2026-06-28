import jwt from "jsonwebtoken"
import { env } from "../config/env.js"
import { User } from "../models/User.model.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { generateAccessToken, generateRefreshToken } from "../utils/generateToken.js"

export const registerUser = asyncHandler(async (req, res) => {
  const { fullName, email, password } = req.body

  if (!fullName || !email || !password) {
    return res.status(400).json(new ApiResponse(400, null, "All fields are required"))
  }

  const existingUser = await User.findOne({ email })
  if (existingUser) {
    return res.status(409).json(new ApiResponse(409, null, "Email already registered"))
  }

  const user = await User.create({ name: fullName, email, password })

  const accessToken = generateAccessToken(user._id)
  const refreshToken = generateRefreshToken(user._id)

  user.refreshToken = refreshToken
  await user.save({ validateBeforeSave: false })

  const safeUser = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  }

  res.status(201).json(
    new ApiResponse(201, { user: safeUser, accessToken, refreshToken }, "User registered successfully")
  )
})

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json(new ApiResponse(400, null, "Email and password are required"))
  }

  const user = await User.findOne({ email }).select("+password")
  if (!user) {
    return res.status(401).json(new ApiResponse(401, null, "Invalid email or password"))
  }

  const isMatch = await user.comparePassword(password)
  if (!isMatch) {
    return res.status(401).json(new ApiResponse(401, null, "Invalid email or password"))
  }

  const accessToken = generateAccessToken(user._id)
  const refreshToken = generateRefreshToken(user._id)

  user.refreshToken = refreshToken
  await user.save({ validateBeforeSave: false })

  const safeUser = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  }

  res.status(200).json(
    new ApiResponse(200, { user: safeUser, accessToken, refreshToken }, "Login successful")
  )
})

export const refreshAccessToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body

  if (!refreshToken) {
    return res.status(401).json(new ApiResponse(401, null, "Refresh token is required"))
  }

  let decoded
  try {
    decoded = jwt.verify(refreshToken, env.jwt.refreshSecret)
  } catch {
    return res.status(401).json(new ApiResponse(401, null, "Refresh token is invalid or expired"))
  }

  const user = await User.findById(decoded.sub).select("+refreshToken")
  if (!user || user.refreshToken !== refreshToken) {
    return res.status(401).json(new ApiResponse(401, null, "Refresh token does not match — please log in again"))
  }

  const newAccessToken = generateAccessToken(user._id)
  const newRefreshToken = generateRefreshToken(user._id)

  user.refreshToken = newRefreshToken
  await user.save({ validateBeforeSave: false })

  res.status(200).json(
    new ApiResponse(200, { accessToken: newAccessToken, refreshToken: newRefreshToken }, "Token refreshed successfully")
  )
})

export const logoutUser = asyncHandler(async (req, res) => {
  if (req.user?._id) {
    await User.findByIdAndUpdate(req.user._id, { refreshToken: null })
  }
  res.status(200).json(new ApiResponse(200, null, "Logged out successfully"))
})