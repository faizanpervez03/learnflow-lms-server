import mongoose from "mongoose"
import { COURSE_LEVELS, COURSE_STATUSES } from "../constants/index.js"

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 140,
      index: "text",
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    subtitle: {
      type: String,
      trim: true,
      maxlength: 240,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 6000,
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    level: {
      type: String,
      enum: Object.values(COURSE_LEVELS),
      default: COURSE_LEVELS.BEGINNER,
    },
    price: {
      type: Number,
      default: 0,
      min: 0,
    },
    thumbnail: {
      url: String,
      publicId: String,
    },
    promoVideo: {
      url: String,
      publicId: String,
      durationSeconds: Number,
    },
    outcomes: [String],
    requirements: [String],
    status: {
      type: String,
      enum: Object.values(COURSE_STATUSES),
      default: COURSE_STATUSES.DRAFT,
      index: true,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    studentsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    publishedAt: Date,
  },
  { timestamps: true },
)

courseSchema.index({ title: "text", subtitle: "text", description: "text" })

export const Course = mongoose.model("Course", courseSchema)
