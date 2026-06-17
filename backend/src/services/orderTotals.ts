import type mongoose from "mongoose";
import { Coupon } from "../models/Coupon.js";
import { Product } from "../models/Product.js";
import { AppError } from "../middleware/error.js";

export async function priceItems(items: Array<{ product: mongoose.Types.ObjectId | string; quantity: number }>, couponCode?: string) {
  const products = await Product.find({ _id: { $in: items.map((item) => item.product) }, isActive: true });
  const lines = items.map((item) => {
    const product = products.find((candidate) => candidate._id.toString() === item.product.toString());
    if (!product) throw new AppError("A product in your order is unavailable", 400);
    if (product.stock < item.quantity) throw new AppError(`${product.title} is low on stock`, 400);
    return {
      product,
      quantity: item.quantity,
      lineTotal: product.price * item.quantity
    };
  });

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  let discount = 0;
  let coupon = null;

  if (couponCode) {
    coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
    if (!coupon) throw new AppError("Invalid coupon", 400);
    const now = new Date();
    if ((coupon.startsAt && coupon.startsAt > now) || (coupon.expiresAt && coupon.expiresAt < now)) {
      throw new AppError("Coupon is not active", 400);
    }
    if (subtotal < coupon.minOrderValue) throw new AppError("Cart does not meet coupon minimum", 400);
    discount = coupon.type === "percentage" ? subtotal * (coupon.value / 100) : coupon.value;
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  }

  const shippingFee = subtotal - discount > 999 ? 0 : 49;
  const tax = Math.round((subtotal - discount) * 0.05);
  const total = Math.max(0, Math.round(subtotal - discount + shippingFee + tax));

  return { lines, subtotal, discount: Math.round(discount), shippingFee, tax, total, coupon };
}
