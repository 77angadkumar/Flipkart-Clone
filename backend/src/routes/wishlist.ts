import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { Wishlist } from "../models/Wishlist.js";

const router = Router();
router.use(protect);

router.get("/", async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user!._id }).populate("products");
    res.json({ success: true, wishlist: wishlist || { products: [] } });
  } catch (error) {
    next(error);
  }
});

router.post("/:productId", async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user!._id },
      { $addToSet: { products: req.params.productId } },
      { new: true, upsert: true }
    ).populate("products");
    res.json({ success: true, wishlist });
  } catch (error) {
    next(error);
  }
});

router.delete("/:productId", async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user!._id },
      { $pull: { products: req.params.productId } },
      { new: true, upsert: true }
    ).populate("products");
    res.json({ success: true, wishlist });
  } catch (error) {
    next(error);
  }
});

export default router;
