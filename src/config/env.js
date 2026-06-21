import "dotenv/config"
import { z } from "zod"

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  CLIENT_ORIGIN: z.string().url().default("http://localhost:5173"),
  MONGO_URI: z.string().optional(),
  DB_NAME: z.string().default("learnflow"),
  JWT_ACCESS_SECRET: z.string().min(16).default("dev-access-secret-change-me"),
  JWT_REFRESH_SECRET: z.string().min(16).default("dev-refresh-secret-change-me"),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  EMAIL_FROM: z.string().email().default("noreply@learnflow.local"),
})

const parsedEnv = envSchema.safeParse(process.env)

if (!parsedEnv.success) {
  console.error("Invalid environment variables", parsedEnv.error.flatten().fieldErrors)
  process.exit(1)
}

const values = parsedEnv.data

if (values.NODE_ENV === "production") {
  const missing = []

  if (!values.MONGO_URI) missing.push("MONGO_URI")
  if (values.JWT_ACCESS_SECRET === "dev-access-secret-change-me") missing.push("JWT_ACCESS_SECRET")
  if (values.JWT_REFRESH_SECRET === "dev-refresh-secret-change-me") missing.push("JWT_REFRESH_SECRET")

  if (missing.length > 0) {
    console.error(`Missing production environment variables: ${missing.join(", ")}`)
    process.exit(1)
  }
}

export const env = {
  nodeEnv: values.NODE_ENV,
  isProduction: values.NODE_ENV === "production",
  port: values.PORT,
  clientOrigin: values.CLIENT_ORIGIN,
  mongoUri: values.MONGO_URI,
  dbName: values.DB_NAME,
  jwt: {
    accessSecret: values.JWT_ACCESS_SECRET,
    refreshSecret: values.JWT_REFRESH_SECRET,
    accessExpiresIn: values.JWT_ACCESS_EXPIRES_IN,
    refreshExpiresIn: values.JWT_REFRESH_EXPIRES_IN,
  },
  cloudinary: {
    cloudName: values.CLOUDINARY_CLOUD_NAME,
    apiKey: values.CLOUDINARY_API_KEY,
    apiSecret: values.CLOUDINARY_API_SECRET,
  },
  smtp: {
    host: values.SMTP_HOST,
    port: values.SMTP_PORT,
    user: values.SMTP_USER,
    pass: values.SMTP_PASS,
    from: values.EMAIL_FROM,
  },
}
