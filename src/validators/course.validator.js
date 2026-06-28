import { z } from "zod"

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id")

export const courseListSchema = z.object({
  query: z.object({
    search: z.string().trim().optional(),
    category: z.string().trim().optional(),
    level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
    sort: z.enum(["newest", "highest-rated", "price-low-high", "price-high-low"]).default("newest"),
  }),
})

// STEP 1 — Basic Info (creates the draft)
export const createCourseSchema = z.object({
  body: z.object({
    title: z.string().trim().min(3).max(140),
    subtitle: z.string().trim().max(240).optional().default(""),
    description: z.string().trim().min(20).max(6000),
    category: z.string().trim().min(2),
    level: z.enum(["beginner", "intermediate", "advanced"]).default("beginner"),
    thumbnail: z.string().url().optional().or(z.literal("")).default(""),
    outcomes: z.array(z.string().trim().min(1)).optional().default([]),
    requirements: z.array(z.string().trim().min(1)).optional().default([]),
  }),
})

// STEP 1 — Basic Info (edit existing draft)
export const updateBasicInfoSchema = z.object({
  params: z.object({ courseId: objectId }),
  body: createCourseSchema.shape.body.partial(),
})

// STEP 2 — Curriculum
const lessonSchema = z.object({
  _id: z.string().optional(),
  title: z
    .string()
    .trim()
    .max(140)
    .transform((val) => (val === "" ? "Untitled Lesson" : val)),
  type: z.enum(["video", "article", "quiz"]).default("video"),
  duration: z.string().trim().optional().default(""),
  contentUrl: z.string().trim().optional().default(""),
  order: z.coerce.number().int().min(0).optional().default(0),
})

const sectionSchema = z.object({
  _id: z.string().optional(),
  title: z
    .string()
    .trim()
    .max(140)
    .transform((val) => (val === "" ? "Untitled Section" : val)),
  order: z.coerce.number().int().min(0).optional().default(0),
  lessons: z.array(lessonSchema).default([]),
})

export const updateCurriculumSchema = z.object({
  params: z.object({ courseId: objectId }),
  body: z.object({
    curriculum: z.array(sectionSchema).min(1, "Add at least one section"),
  }),
})

// STEP 3 — Pricing
export const updatePricingSchema = z.object({
  params: z.object({ courseId: objectId }),
  body: z.object({
    pricing: z.object({
      type: z.enum(["free", "paid"]),
      currency: z.string().trim().default("USD"),
      amount: z.coerce.number().min(0).default(0),
      valueProps: z.array(z.string().trim().min(1)).default([]),
      earlyBirdDiscount: z
        .object({
          enabled: z.boolean().default(false),
          percentage: z.coerce.number().min(0).max(100).default(0),
        })
        .default({ enabled: false, percentage: 0 }),
    }),
  }),
})

export const courseIdParamSchema = z.object({
  params: z.object({ courseId: objectId }),
})