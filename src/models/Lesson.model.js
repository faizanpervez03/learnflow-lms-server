import mongoose from "mongoose"

const lessonSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    sectionTitle: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    order: {
      type: Number,
      required: true,
      min: 1,
    },
    video: {
      url: String,
      publicId: String,
      durationSeconds: Number,
    },
    resources: [
      {
        title: String,
        url: String,
        publicId: String,
      },
    ],
    isPreview: {
      type: Boolean,
      default: false,
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true },
)

lessonSchema.index({ course: 1, order: 1 }, { unique: true })

export const Lesson = mongoose.model("Lesson", lessonSchema)
