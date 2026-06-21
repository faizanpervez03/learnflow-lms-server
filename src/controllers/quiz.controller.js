import { Quiz } from "../models/Quiz.model.js"
import { QuizAttempt } from "../models/QuizAttempt.model.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

export const getQuizById = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.quizId)

  if (!quiz) {
    throw new ApiError(404, "Quiz not found")
  }

  const safeQuiz = quiz.toObject()
  safeQuiz.questions = safeQuiz.questions.map(({ correctOptionIndex, ...question }) => question)

  res.json(new ApiResponse(200, safeQuiz, "Quiz fetched successfully"))
})

export const submitQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.quizId)

  if (!quiz) {
    throw new ApiError(404, "Quiz not found")
  }

  const answers = req.validated.body.answers
  const evaluatedAnswers = quiz.questions.map((question) => {
    const answer = answers.find((item) => item.questionId === question._id.toString())
    const selectedOptionIndex = answer?.selectedOptionIndex

    return {
      question: question._id,
      selectedOptionIndex,
      isCorrect: selectedOptionIndex === question.correctOptionIndex,
    }
  })

  const score = evaluatedAnswers.filter((answer) => answer.isCorrect).length
  const percentage = Math.round((score / quiz.questions.length) * 100)
  const passed = percentage >= quiz.passingScore

  const attempt = await QuizAttempt.create({
    student: req.user._id,
    quiz: quiz._id,
    answers: evaluatedAnswers,
    score,
    percentage,
    passed,
    startedAt: req.body.startedAt,
  })

  res.status(201).json(new ApiResponse(201, attempt, "Quiz submitted successfully"))
})
