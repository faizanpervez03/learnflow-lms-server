import { Mentor } from "../models/Mentor.model.js"
import { Booking } from "../models/Booking.model.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

export const getMentors = asyncHandler(async (req, res) => {
  const mentors = await Mentor.find({ isAvailable: true })
    .populate("user", "name avatar bio")
    .sort({ rating: -1 })

  res.json(new ApiResponse(200, mentors, "Mentors fetched successfully"))
})

export const bookMentor = asyncHandler(async (req, res) => {
  const mentor = await Mentor.findById(req.params.mentorId)

  if (!mentor) {
    throw new ApiError(404, "Mentor not found")
  }

  const booking = await Booking.create({
    student: req.user._id,
    mentor: mentor._id,
    startsAt: req.body.startsAt,
    endsAt: req.body.endsAt,
    notes: req.body.notes,
  })

  res.status(201).json(new ApiResponse(201, booking, "Mentor booking created successfully"))
})
