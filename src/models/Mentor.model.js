import mongoose from "mongoose"

const mentorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    headline: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    expertise: {
      type: [String],
      default: [],
      index: true,
    },
    hourlyRate: {
      type: Number,
      default: 0,
      min: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true },
)

export const Mentor = mongoose.model("Mentor", mentorSchema)
