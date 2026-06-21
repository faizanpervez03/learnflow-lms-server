import { z } from "zod"

export const courseListSchema = z.object({
  query: z.object({
    search: z.string().trim().optional(),
    category: z.string().trim().optional(),
    level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(12),
    sort: z.enum(["newest", "highest-rated", "price-low-high", "price-high-low"]).default("newest"),
  }),
})

export const createCourseSchema = z.object({
  body: z.object({
    title: z.string().trim().min(3).max(140),
    subtitle: z.string().trim().max(240).optional(),
    description: z.string().trim().max(6000).optional(),
    category: z.string().trim().min(2),
    level: z.enum(["beginner", "intermediate", "advanced"]).default("beginner"),
    price: z.number().min(0).default(0),
    outcomes: z.array(z.string().trim()).default([]),
    requirements: z.array(z.string().trim()).default([]),
  }),
})
