import jwt from "jsonwebtoken"
import { env } from "../config/env.js"

export const generateAccessToken = (userId) => {
  return jwt.sign({ sub: userId }, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiresIn,
  })
}

export const generateRefreshToken = (userId) => {
  return jwt.sign({ sub: userId }, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshExpiresIn,
  })
}

export const verifyToken = (token) => {
  return jwt.verify(token, env.jwt.accessSecret)
}