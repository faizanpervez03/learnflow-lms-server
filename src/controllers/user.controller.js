import { User } from "../models/User.model.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select("-password -refreshToken").sort({ createdAt: -1 })
  res.json(new ApiResponse(200, users, "Users fetched successfully"))
})

export const getUserProfile = asyncHandler(async (req, res) => {
  res.json(new ApiResponse(200, req.user, "Profile fetched successfully"))
})

export const updateUserProfile = asyncHandler(async (req, res) => {
  const allowedFields = ["name", "bio"]
  const updates = Object.fromEntries(
    Object.entries(req.body).filter(([key]) => allowedFields.includes(key)),
  )

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  }).select("-password -refreshToken")

  res.json(new ApiResponse(200, user, "Profile updated successfully"))
})


export const becomeInstructor = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)

  if (user.role === "instructor") {
    return res.status(400).json(new ApiResponse(400, null, "You are already an instructor"))
  }

  user.role = "instructor"
  await user.save()

  const safeUser = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  }

  res.status(200).json(new ApiResponse(200, { user: safeUser }, "You are now an instructor"))
})