import { Router } from "express";
import type mongoose from "mongoose";
import { body } from "express-validator";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { Cart } from "../models/Cart.js";

const router = Router();
router.use(protect);

type CartLine = {
  product: mongoose.Types.ObjectId | string;
  quantity: number;
  toObject(): { product: mongoose.Types.ObjectId | string; quantity: number };
};

router.get("/", async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user!._id }).populate("items.product").populate("coupon");
    res.json({ success: true, cart: cart || { items: [] } });
  } catch (error) {
    next(error);
  }
});

router.post("/items", body("product").notEmpty(), body("quantity").isInt({ min: 1 }), validate, async (req, res, next) => {
  try {
    const cart = await Cart.findOneAndUpdate({ user: req.user!._id }, { $setOnInsert: { items: [] } }, { new: true, upsert: true });
    const item = (cart.items as unknown as CartLine[]).find((line) => line.product.toString() === req.body.product);
    if (item) item.quantity += Number(req.body.quantity);
    else cart.items.push({ product: req.body.product, quantity: req.body.quantity });
    await cart.save();
    await cart.populate("items.product");
    res.json({ success: true, cart });
  } catch (error) {
    next(error);
  }
});

router.patch("/items/:productId", body("quantity").isInt({ min: 0 }), validate, async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user!._id });
    if (!cart) return res.json({ success: true, cart: { items: [] } });
    const items = cart.items as unknown as CartLine[];
    const nextItems = req.body.quantity === 0
      ? items.filter((line) => line.product.toString() !== req.params.productId)
      : items.map((line) => (line.product.toString() === req.params.productId ? { ...line.toObject(), quantity: req.body.quantity } : line));
    cart.set("items", nextItems);
    await cart.save();
    await cart.populate("items.product");
    res.json({ success: true, cart });
  } catch (error) {
    next(error);
  }
});

router.delete("/", async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user!._id }, { items: [], coupon: undefined });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;
