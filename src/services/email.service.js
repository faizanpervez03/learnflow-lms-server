import nodemailer from "nodemailer"
import { env } from "../config/env.js"
import { logger } from "../utils/logger.js"

export const sendEmail = async ({ to, subject, html, text }) => {
  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
    logger.warn("SMTP is not configured. Email skipped.", { to, subject })
    return { skipped: true }
  }

  const transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port || 587,
    secure: env.smtp.port === 465,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  })

  return transporter.sendMail({
    from: env.smtp.from,
    to,
    subject,
    html,
    text,
  })
}
