import { v2 as cloudinary } from "cloudinary";
import multer from "multer";

const hasCloudinary =
  Boolean(process.env.CLOUDINARY_CLOUD_NAME) &&
  Boolean(process.env.CLOUDINARY_API_KEY) &&
  Boolean(process.env.CLOUDINARY_API_SECRET);

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

/**
 * Memory uploads → Cloudinary in controller (works with cloudinary + multer).
 * Folder presets: avatars max 2MB, trips max 5MB.
 */
export function createUploadMiddleware(folderSubpath, maxBytes) {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes },
    fileFilter: (req, file, cb) => {
      const ok = ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
      if (!ok) {
        cb(new Error("Only JPEG, PNG, and WebP images are allowed"));
        return;
      }
      cb(null, true);
    },
  }).single("file");
}

export async function uploadBufferToCloudinary(buffer, folder, mimetype) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `traveloop/${folder}`,
        resource_type: "image",
        chunk_size: 6000000,
      },
      (err, result) => {
        if (err) reject(err);
        else resolve(result?.secure_url);
      },
    );
    uploadStream.end(buffer);
  });
}

export { cloudinary, hasCloudinary };
