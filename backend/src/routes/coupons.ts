import { Router } from "express";
import { body } from "express-validator";
import { authorize, protect } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";
import { validate } from "../middleware/validate.js";
import { Coupon } from "../models/Coupon.js";

const router = Router();

router.post("/validate", body("code").notEmpty(), body("subtotal").isNumeric(), validate, async (req, res, next) => {
  try {
    const coupon = await Coupon.findOne({ code: req.body.code.toUpperCase(), isActive: true });
    if (!coupon) throw new AppError("Invalid coupon", 404);
    if (req.body.subtotal < coupon.minOrderValue) throw new AppError("Cart value is too low for this coupon", 400);
    res.json({ success: true, coupon });
  } catch (error) {
    next(error);
  }
});

router.get("/", protect, authorize("admin"), async (_req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json({ success: true, coupons });
  } catch (error) {
    next(error);
  }
});

router.post("/", protect, authorize("admin"), body("code").notEmpty(), body("type").isIn(["percentage", "flat"]), body("value").isNumeric(), validate, async (req, res, next) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, coupon });
  } catch (error) {
    next(error);
  }
});

export default router;
