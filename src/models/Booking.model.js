import mongoose from "mongoose"
import { BOOKING_STATUSES } from "../constants/index.js"

const bookingSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    mentor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Mentor",
      required: true,
      index: true,
    },
    startsAt: {
      type: Date,
      required: true,
      index: true,
    },
    endsAt: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(BOOKING_STATUSES),
      default: BOOKING_STATUSES.PENDING,
      index: true,
    },
    meetingUrl: String,
    notes: String,
  },
  { timestamps: true },
)

export const Booking = mongoose.model("Booking", bookingSchema)
