import { Router } from "express";
import { body } from "express-validator";
import { authorize, protect } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";
import { validate } from "../middleware/validate.js";
import { Category } from "../models/Category.js";

const router = Router();

router.get("/", async (_req, res, next) => {
  try {
    const categories = await Category.find().sort({ featured: -1, name: 1 });
    res.json({ success: true, categories });
  } catch (error) {
    next(error);
  }
});

router.post("/", protect, authorize("admin"), body("name").notEmpty(), body("slug").notEmpty(), validate, async (req, res, next) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json({ success: true, category });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", protect, authorize("admin"), async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!category) throw new AppError("Category not found", 404);
    res.json({ success: true, category });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", protect, authorize("admin"), async (req, res, next) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;
