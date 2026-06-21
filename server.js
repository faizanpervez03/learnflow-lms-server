import app from "./src/app.js"
import { connectDB } from "./src/config/db.js"
import { env } from "./src/config/env.js"
import { logger } from "./src/utils/logger.js"
import { seedCoursesIfNeeded } from "./src/services/seedCourses.service.js"

const startServer = async () => {
  await connectDB()

  if (!env.isProduction) {
    await seedCoursesIfNeeded()
  }

  app.listen(env.port, () => {
    logger.info(`LearnFlow API is running on http://localhost:${env.port}`)
  })
}

startServer().catch((error) => {
  logger.error("Failed to start LearnFlow API", {
    message: error.message,
    stack: error.stack,
  })
  process.exit(1)
})