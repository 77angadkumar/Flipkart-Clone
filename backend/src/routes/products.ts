import { Router } from "express";
import { body } from "express-validator";
import { authorize, protect } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";
import { validate } from "../middleware/validate.js";
import { Category } from "../models/Category.js";
import { Product } from "../models/Product.js";
import { Review } from "../models/Review.js";
import { clearCachePrefix, getCache, setCache } from "../utils/cache.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const key = `products:${JSON.stringify(req.query)}`;
    const cached = await getCache(key);
    if (cached) return res.json(cached);

    const page = Math.max(Number(req.query.page || 1), 1);
    const limit = Math.min(Number(req.query.limit || 12), 48);
    const match: Record<string, unknown> = { isActive: true };
    if (req.query.category) match.category = req.query.category;
    if (req.query.brand) match.brand = { $in: String(req.query.brand).split(",") };
    if (req.query.search) match.$text = { $search: String(req.query.search) };
    if (req.query.min || req.query.max) match.price = { $gte: Number(req.query.min || 0), $lte: Number(req.query.max || 9999999) };
    if (req.query.rating) match.ratingAverage = { $gte: Number(req.query.rating) };

    const sortMap: Record<string, Record<string, 1 | -1>> = {
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      rating: { ratingAverage: -1 },
      newest: { createdAt: -1 },
      popular: { soldCount: -1 }
    };
    const sort = sortMap[String(req.query.sort || "popular")] || sortMap.popular;
    const [result] = await Product.aggregate([
      { $match: match },
      {
        $facet: {
          items: [
            { $sort: sort },
            { $skip: (page - 1) * limit },
            { $limit: limit },
            { $lookup: { from: "categories", localField: "category", foreignField: "_id", as: "category" } },
            { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } }
          ],
          total: [{ $count: "count" }],
          brands: [{ $group: { _id: "$brand", count: { $sum: 1 } } }, { $sort: { count: -1 } }],
          price: [{ $group: { _id: null, min: { $min: "$price" }, max: { $max: "$price" } } }]
        }
      }
    ]);
    const total = result?.total?.[0]?.count || 0;
    const response = { success: true, items: result?.items || [], page, pages: Math.ceil(total / limit), total, facets: { brands: result?.brands || [], price: result?.price?.[0] || null } };
    await setCache(key, response, 90);
    res.json(response);
  } catch (error) {
    next(error);
  }
});

router.get("/autocomplete", async (req, res, next) => {
  try {
    const search = String(req.query.q || "");
    const items = await Product.find({ title: new RegExp(search, "i"), isActive: true }).select("title slug brand images").limit(8);
    res.json({ success: true, items });
  } catch (error) {
    next(error);
  }
});

router.get("/recommendations", async (req, res, next) => {
  try {
    const tags = String(req.query.tags || "").split(",").filter(Boolean);
    const category = req.query.category ? { category: req.query.category } : {};
    const exclude = req.query.exclude ? { _id: { $ne: req.query.exclude } } : {};
    const items = await Product.find(tags.length ? { tags: { $in: tags }, isActive: true, ...exclude } : { isFeatured: true, isActive: true, ...category, ...exclude })
      .sort({ ratingAverage: -1, soldCount: -1 })
      .limit(10);
    res.json({ success: true, items, strategy: tags.length ? "tag-similarity" : "featured-popularity" });
  } catch (error) {
    next(error);
  }
});

router.get("/:slug", async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true }).populate("category");
    if (!product) throw new AppError("Product not found", 404);
    const reviews = await Review.find({ product: product._id }).populate("user", "name avatar").sort({ createdAt: -1 }).limit(20);
    res.json({ success: true, product, reviews });
  } catch (error) {
    next(error);
  }
});

router.post(
  "/",
  protect,
  authorize("admin"),
  body("title").notEmpty(),
  body("slug").notEmpty(),
  body("brand").notEmpty(),
  body("price").isNumeric(),
  body("stock").isInt({ min: 0 }),
  validate,
  async (req, res, next) => {
    try {
      const category = await Category.findById(req.body.category);
      if (!category) throw new AppError("Category not found", 400);
      const product = await Product.create(req.body);
      await clearCachePrefix("products:");
      res.status(201).json({ success: true, product });
    } catch (error) {
      next(error);
    }
  }
);

router.patch("/:id", protect, authorize("admin"), async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) throw new AppError("Product not found", 404);
    await clearCachePrefix("products:");
    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", protect, authorize("admin"), async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) throw new AppError("Product not found", 404);
    await clearCachePrefix("products:");
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;
