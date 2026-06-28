import multer from "multer"

const storage = multer.memoryStorage()

const fileFilter = (req, file, cb) => {
  const allowed = ["image/", "video/", "application/pdf"]
  if (allowed.some((type) => file.mimetype.startsWith(type))) {
    cb(null, true)
  } else {
    cb(new Error("Unsupported file type"))
  }
}

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 200 * 1024 * 1024 }, // 200MB ceiling, mainly for lesson videos
})