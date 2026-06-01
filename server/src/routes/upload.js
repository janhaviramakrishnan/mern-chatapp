import express from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { authRequired } from "../middleware/auth.js";

const router = express.Router();
const upload = multer({ limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB

const useCloudinary = (process.env.USE_CLOUDINARY || "false").toLowerCase() === "true";

if (useCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
}

router.post("/", authRequired, upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file" });

  if (useCloudinary) {
    try {
      const result = await cloudinary.uploader.upload_stream(
        { folder: "mernchat" },
        (err, uploaded) => {
          if (err) return res.status(500).json({ error: "Upload failed" });
          return res.json({ url: uploaded.secure_url, mimeType: req.file.mimetype });
        }
      );
      // piping to cloudinary
      const stream = result;
      stream.end(req.file.buffer);
    } catch (e) {
      return res.status(500).json({ error: "Upload error" });
    }
  } else {
    // temp local fallback (for dev only)
    const base64 = req.file.buffer.toString("base64");
    const url = `data:${req.file.mimetype};base64,${base64}`;
    res.json({ url, mimeType: req.file.mimetype });
  }
});

export default router;
