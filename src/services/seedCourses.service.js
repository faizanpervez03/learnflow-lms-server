import { Course } from "../models/Course.model.js"
import { User } from "../models/User.model.js"
import { COURSE_LEVELS, COURSE_STATUSES, USER_ROLES } from "../constants/index.js"
import { logger } from "../utils/logger.js"

const instructorEmail = "instructor@learnflow.local"

const courseSeeds = [
  {
    title: "Mastering UI Design Systems",
    subtitle: "Build scalable design systems that keep product teams consistent and fast.",
    description: "Learn how to structure tokens, components, documentation, and governance for a production-ready design system.",
    category: "Design",
    level: COURSE_LEVELS.INTERMEDIATE,
    price: 59,
    thumbnail: { url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format" },
    outcomes: [
      "Create reusable design tokens",
      "Document accessible component patterns",
      "Set up a scalable handoff workflow",
      "Measure and maintain design consistency",
    ],
    requirements: ["Basic Figma knowledge", "Familiarity with product workflows"],
    averageRating: 4.8,
    reviewsCount: 128,
    studentsCount: 1240,
  },
  {
    title: "Full-Stack APIs with Node.js",
    subtitle: "Ship production-ready REST APIs with authentication, validation, and clean architecture.",
    description: "Build an Express and MongoDB API with solid structure, security basics, and maintainable patterns.",
    category: "Development",
    level: COURSE_LEVELS.BEGINNER,
    price: 0,
    thumbnail: { url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&auto=format" },
    outcomes: [
      "Design REST endpoints cleanly",
      "Validate and sanitize incoming requests",
      "Add authentication and authorization",
      "Persist data with MongoDB and Mongoose",
    ],
    requirements: ["Basic JavaScript", "Node.js fundamentals"],
    averageRating: 4.7,
    reviewsCount: 94,
    studentsCount: 2034,
  },
  {
    title: "Modern SaaS Growth Strategy",
    subtitle: "Learn the practical playbook behind acquisition, retention, and expansion for SaaS products.",
    description: "Map growth loops, pricing experiments, onboarding improvements, and content strategy into one repeatable system.",
    category: "Business",
    level: COURSE_LEVELS.ADVANCED,
    price: 79,
    thumbnail: { url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&auto=format" },
    outcomes: [
      "Set up growth experiments",
      "Improve onboarding conversion",
      "Track retention and expansion signals",
      "Translate metrics into action plans",
    ],
    requirements: ["Comfort with product metrics", "Basic marketing knowledge"],
    averageRating: 4.9,
    reviewsCount: 61,
    studentsCount: 860,
  },
  {
    title: "Marketing Analytics Essentials",
    subtitle: "Turn raw marketing data into clear decisions that improve campaign performance.",
    description: "Use analytics, attribution basics, and dashboarding to understand which channels actually drive results.",
    category: "Marketing",
    level: COURSE_LEVELS.BEGINNER,
    price: 39,
    thumbnail: { url: "https://images.unsplash.com/photo-1557838923-2985c318be48?w=800&auto=format" },
    outcomes: [
      "Read marketing dashboards confidently",
      "Compare channel performance",
      "Interpret conversion and retention trends",
      "Build reporting you can act on",
    ],
    requirements: ["Spreadsheet basics"],
    averageRating: 4.6,
    reviewsCount: 48,
    studentsCount: 713,
  },
]

const createSlug = (title, suffix = "") => {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")

  return suffix ? `${base}-${suffix}` : base
}

const getOrCreateInstructor = async () => {
  const existing = await User.findOne({ email: instructorEmail })

  if (existing) {
    return existing
  }

  return User.create({
    name: "LearnFlow Instructor",
    email: instructorEmail,
    password: "LearnFlow123!",
    role: USER_ROLES.INSTRUCTOR,
    bio: "Platform instructor for seeded catalog courses.",
    avatar: {
      url: "https://randomuser.me/api/portraits/men/45.jpg",
    },
    isEmailVerified: true,
  })
}

export const seedCoursesIfNeeded = async () => {
  const existingCount = await Course.countDocuments()

  if (existingCount > 0) {
    logger.info(`Skipping course seed; found ${existingCount} existing courses.`)
    return
  }

  const instructor = await getOrCreateInstructor()

  const documents = courseSeeds.map((course, index) => ({
    ...course,
    slug: createSlug(course.title, String(index + 1)),
    instructor: instructor._id,
    status: COURSE_STATUSES.PUBLISHED,
    publishedAt: new Date(),
  }))

  await Course.insertMany(documents)
  logger.info(`Seeded ${documents.length} courses for the catalog.`)
}