import { z } from "zod"

export const submitQuizSchema = z.object({
  body: z.object({
    answers: z.array(
      z.object({
        questionId: z.string().min(1),
        selectedOptionIndex: z.number().int().min(0),
      }),
    ),
  }),
})
