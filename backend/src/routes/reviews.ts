import { Router } from "express";
import { body } from "express-validator";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { Product } from "../models/Product.js";
import { Review } from "../models/Review.js";
import { Notification } from "../models/Notification.js";

const router = Router();

async function refreshReviewStats(productId: unknown) {
  const stats = await Review.aggregate([
    { $match: { product: productId } },
    {
      $group: {
        _id: "$product",
        average: { $avg: "$rating" },
        count: { $sum: 1 },
        distribution: { $push: "$rating" }
      }
    }
  ]);
  const distribution = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: stats[0]?.distribution.filter((value: number) => value === rating).length || 0
  }));
  await Product.findByIdAndUpdate(productId, {
    ratingAverage: Number((stats[0]?.average || 0).toFixed(1)),
    ratingCount: stats[0]?.count || 0
  });
  return { average: Number((stats[0]?.average || 0).toFixed(1)), count: stats[0]?.count || 0, distribution };
}

router.get("/:productId", async (req, res, next) => {
  try {
    const sortMap: Record<string, Record<string, 1 | -1>> = {
      newest: { createdAt: -1 },
      highest: { rating: -1 },
      lowest: { rating: 1 },
      helpful: { helpful: -1 }
    };
    const sort = sortMap[String(req.query.sort || "newest")] || sortMap.newest;
    const reviews = await Review.find({ product: req.params.productId }).populate("user", "name avatar").sort(sort);
    const stats = await refreshReviewStats(req.params.productId);
    res.json({ success: true, reviews, stats });
  } catch (error) {
    next(error);
  }
});

router.post("/", protect, body("product").notEmpty(), body("rating").isInt({ min: 1, max: 5 }), body("comment").notEmpty(), validate, async (req, res, next) => {
  try {
    const review = await Review.findOneAndUpdate(
      { product: req.body.product, user: req.user!._id },
      { ...req.body, user: req.user!._id },
      { upsert: true, new: true, runValidators: true }
    ).populate("user", "name avatar");
    const stats = await refreshReviewStats(review.product);
    await Notification.create({
      audience: "admin",
      type: "review_received",
      title: "New product review",
      message: `${req.user!.name} reviewed a product with ${req.body.rating} stars`,
      href: `/products/${req.body.product}`
    });
    res.status(201).json({ success: true, review, stats });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", protect, body("rating").optional().isInt({ min: 1, max: 5 }), validate, async (req, res, next) => {
  try {
    const review = await Review.findOneAndUpdate({ _id: req.params.id, user: req.user!._id }, req.body, { new: true, runValidators: true });
    if (!review) return res.status(404).json({ success: false, message: "Review not found" });
    const stats = await refreshReviewStats(review.product);
    res.json({ success: true, review, stats });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", protect, async (req, res, next) => {
  try {
    const review = await Review.findOneAndDelete({ _id: req.params.id, user: req.user!._id });
    if (!review) return res.status(404).json({ success: false, message: "Review not found" });
    const stats = await refreshReviewStats(review.product);
    res.json({ success: true, stats });
  } catch (error) {
    next(error);
  }
});

export default router;
