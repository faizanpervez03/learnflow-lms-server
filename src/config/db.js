import mongoose from "mongoose"
import { env } from "./env.js"
import { logger } from "../utils/logger.js"

mongoose.set("strictQuery", true)
mongoose.set("bufferCommands", false)

export const isDBConnected = () => mongoose.connection.readyState === 1

export const connectDB = async () => {
  if (!env.mongoUri) {
    logger.warn("MONGO_URI is not set. API started without a database connection.")
    return null
  }

  const connection = await mongoose.connect(env.mongoUri, {
    dbName: env.dbName,
    autoIndex: !env.isProduction,
    serverSelectionTimeoutMS: 5000,
  })

  logger.info(`MongoDB is connected: ${connection.connection.host}/${connection.connection.name}`)
  return connection
}

export const disconnectDB = async () => {
  await mongoose.disconnect()
}