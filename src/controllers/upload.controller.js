import cloudinary from "../config/cloudinary.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

const resourceTypeFor = (mimetype) => {
  if (mimetype.startsWith("image/")) return "image"
  if (mimetype.startsWith("video/")) return "video"
  return "raw"
}

const streamUpload = (buffer, folder, resourceType) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: resourceType },
      (error, result) => {
        if (error) return reject(error)
        resolve(result)
      },
    )
    stream.end(buffer)
  })
}

export const uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "No file provided")

  const folder = req.body.folder === "thumbnail" ? "learnflow/thumbnails" : "learnflow/lessons"
  const resourceType = resourceTypeFor(req.file.mimetype)

  const result = await streamUpload(req.file.buffer, folder, resourceType)

  res.status(201).json(
    new ApiResponse(201, {
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: result.resource_type,
      duration: result.duration ? Math.round(result.duration) : null, // seconds, for video
    }, "File uploaded successfully"),
  )
})