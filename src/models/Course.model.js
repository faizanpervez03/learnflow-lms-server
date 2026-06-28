import mongoose from "mongoose"

const lessonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    type: { type: String, enum: ["video", "article", "quiz"], default: "video" },
    duration: { type: String, default: "" }, // e.g. "05:20" or "10 min read"
    contentUrl: { type: String, default: "" }, // video URL / article body URL / quiz id
    order: { type: Number, required: true },
  },
  { _id: true, timestamps: false },
)

const sectionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    order: { type: Number, required: true },
    lessons: { type: [lessonSchema], default: [] },
  },
  { _id: true, timestamps: false },
)

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    subtitle: { type: String, trim: true, maxlength: 240, default: "" },
    description: { type: String, required: true, maxlength: 6000 },
    slug: { type: String, required: true, unique: true, index: true },
    category: { type: String, required: true, trim: true },
    level: { type: String, enum: ["beginner", "intermediate", "advanced"], default: "beginner" },
    thumbnail: { type: String, default: "" },

    outcomes: { type: [String], default: [] },
    requirements: { type: [String], default: [] },

    curriculum: { type: [sectionSchema], default: [] },

    pricing: {
      type: {
        type: String,
        enum: ["free", "paid"],
        default: "free",
      },
      currency: { type: String, default: "USD" },
      amount: { type: Number, default: 0, min: 0 },
      valueProps: { type: [String], default: [] },
      earlyBirdDiscount: {
        enabled: { type: Boolean, default: false },
        percentage: { type: Number, default: 0, min: 0, max: 100 },
      },
    },

    instructor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },

    status: { type: String, enum: ["draft", "published"], default: "draft", index: true },
    publishedAt: { type: Date, default: null },

    averageRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    enrollmentCount: { type: Number, default: 0 },
  },
  { timestamps: true },
)

courseSchema.index({ title: "text", description: "text", category: "text" })

// Virtuals useful for the Publish step UI
courseSchema.virtual("totalLessons").get(function () {
  return this.curriculum.reduce((sum, section) => sum + section.lessons.length, 0)
})

courseSchema.virtual("totalDurationLabel").get(function () {
  // duration is free-text per lesson (e.g. "05:20"), so we just return a count-based label
  return `${this.totalLessons} Lessons`
})

courseSchema.set("toJSON", { virtuals: true })

export const Course = mongoose.model("Course", courseSchema)