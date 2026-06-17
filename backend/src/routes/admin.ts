import { Router } from "express";
import { authorize, protect } from "../middleware/auth.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { User } from "../models/User.js";

const router = Router();
router.use(protect, authorize("admin"));

router.get("/dashboard", async (_req, res, next) => {
  try {
    const [revenue, orders, users, products, lowStock, sales, topProducts, topCategories, userGrowth] = await Promise.all([
      Order.aggregate([{ $match: { "payment.status": { $in: ["paid", "pending"] } } }, { $group: { _id: null, total: { $sum: "$total" } } }]),
      Order.countDocuments(),
      User.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Product.find({ stock: { $lte: 8 } }).select("title stock sku").limit(10),
      Order.aggregate([
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, revenue: { $sum: "$total" }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $limit: 30 }
      ]),
      Product.find({ isActive: true }).sort({ soldCount: -1, ratingAverage: -1 }).select("title soldCount stock price").limit(8),
      Product.aggregate([
        { $match: { isActive: true } },
        { $lookup: { from: "categories", localField: "category", foreignField: "_id", as: "category" } },
        { $unwind: "$category" },
        { $group: { _id: "$category.name", products: { $sum: 1 }, sold: { $sum: "$soldCount" } } },
        { $sort: { sold: -1, products: -1 } },
        { $limit: 8 }
      ]),
      User.aggregate([
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $limit: 30 }
      ])
    ]);
    res.json({
      success: true,
      metrics: { revenue: revenue[0]?.total || 0, orders, users, products, lowStockCount: lowStock.length },
      lowStock,
      sales,
      topProducts,
      topCategories,
      userGrowth
    });
  } catch (error) {
    next(error);
  }
});

export default router;
