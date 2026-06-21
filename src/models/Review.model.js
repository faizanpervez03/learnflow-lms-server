import mongoose from "mongoose"

const reviewSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 1200,
    },
  },
  { timestamps: true },
)

reviewSchema.index({ student: 1, course: 1 }, { unique: true })

export const Review = mongoose.model("Review", reviewSchema)
