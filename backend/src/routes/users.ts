import { Router } from "express";
import { authorize, protect } from "../middleware/auth.js";
import { User } from "../models/User.js";

const router = Router();
router.use(protect);

router.patch("/me", async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.user!._id, req.body, { new: true });
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
});

router.get("/me", async (req, res, next) => {
  try {
    const user = await User.findById(req.user!._id).populate("recentlyViewed");
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
});

router.post("/me/addresses", async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.user!._id, { $push: { addresses: req.body } }, { new: true });
    res.status(201).json({ success: true, user });
  } catch (error) {
    next(error);
  }
});

router.post("/me/payment-methods", async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.user!._id, { $push: { savedPaymentMethods: req.body } }, { new: true });
    res.status(201).json({ success: true, user });
  } catch (error) {
    next(error);
  }
});

router.post("/me/recently-viewed/:productId", async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user!._id, {
      $pull: { recentlyViewed: req.params.productId }
    });
    const user = await User.findByIdAndUpdate(
      req.user!._id,
      { $push: { recentlyViewed: { $each: [req.params.productId], $position: 0, $slice: 12 } } },
      { new: true }
    ).populate("recentlyViewed");
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
});

router.get("/", authorize("admin"), async (_req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/role", authorize("admin"), async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
});

export default router;
