import mongoose from "mongoose"

const questionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
    },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (options) => options.length >= 2,
        message: "A question must have at least two options.",
      },
    },
    correctOptionIndex: {
      type: Number,
      required: true,
      min: 0,
    },
    explanation: String,
  },
  { _id: true },
)

const quizSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },
    lesson: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lesson",
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    passingScore: {
      type: Number,
      default: 70,
      min: 1,
      max: 100,
    },
    timeLimitMinutes: {
      type: Number,
      default: 15,
      min: 1,
    },
    questions: [questionSchema],
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true },
)

export const Quiz = mongoose.model("Quiz", quizSchema)
