const formatMessage = (level, message, meta) => {
  const timestamp = new Date().toISOString()
  const metaText = meta ? ` ${JSON.stringify(meta)}` : ""
  return `[${timestamp}] ${level.toUpperCase()}: ${message}${metaText}`
}

export const logger = {
  info: (message, meta) => console.info(formatMessage("info", message, meta)),
  warn: (message, meta) => console.warn(formatMessage("warn", message, meta)),
  error: (message, meta) => console.error(formatMessage("error", message, meta)),
  debug: (message, meta) => {
    if (process.env.NODE_ENV !== "production") {
      console.debug(formatMessage("debug", message, meta))
    }
  },
}
