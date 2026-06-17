import { Router } from "express";
import { authorize, protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { cloudinary } from "../config/cloudinary.js";
import { AppError } from "../middleware/error.js";

const router = Router();

router.post("/image", protect, authorize("admin"), upload.single("image"), async (req, res, next) => {
  try {
    if (!req.file) throw new AppError("Image file is required", 400);
    const dataUri = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
    const result = await cloudinary.uploader.upload(dataUri, { folder: "bazaarly/products" });
    res.status(201).json({ success: true, image: { url: result.secure_url, publicId: result.public_id } });
  } catch (error) {
    next(error);
  }
});

export default router;
