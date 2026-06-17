import { Router } from "express";
import crypto from "crypto";
import Razorpay from "razorpay";
import Stripe from "stripe";
import { body } from "express-validator";
import { env } from "../config/env.js";
import { protect } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";
import { validate } from "../middleware/validate.js";
import { Order } from "../models/Order.js";

const router = Router();
router.use(protect);

const razorpay = env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET ? new Razorpay({ key_id: env.RAZORPAY_KEY_ID, key_secret: env.RAZORPAY_KEY_SECRET }) : null;
const stripe = env.STRIPE_SECRET_KEY ? new Stripe(env.STRIPE_SECRET_KEY) : null;

type CheckoutItem = {
  quantity: number;
  price: number;
  title?: string;
};

router.post("/razorpay/order", body("orderId").notEmpty(), validate, async (req, res, next) => {
  try {
    if (!razorpay) throw new AppError("Razorpay is not configured", 501);
    const order = await Order.findById(req.body.orderId);
    if (!order) throw new AppError("Order not found", 404);
    const paymentOrder = await razorpay.orders.create({
      amount: order.total * 100,
      currency: "INR",
      receipt: order.orderNumber
    });
    res.json({ success: true, paymentOrder });
  } catch (error) {
    next(error);
  }
});

router.post("/razorpay/verify", body("orderId").notEmpty(), body("razorpay_order_id").notEmpty(), body("razorpay_payment_id").notEmpty(), body("razorpay_signature").notEmpty(), validate, async (req, res, next) => {
  try {
    if (!env.RAZORPAY_KEY_SECRET) throw new AppError("Razorpay is not configured", 501);
    const expected = crypto
      .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
      .update(`${req.body.razorpay_order_id}|${req.body.razorpay_payment_id}`)
      .digest("hex");
    if (expected !== req.body.razorpay_signature) throw new AppError("Payment verification failed", 400);
    const order = await Order.findByIdAndUpdate(req.body.orderId, { payment: { provider: "razorpay", status: "paid", transactionId: req.body.razorpay_payment_id } }, { new: true });
    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
});

router.post("/stripe/session", body("orderId").notEmpty(), validate, async (req, res, next) => {
  try {
    if (!stripe) throw new AppError("Stripe is not configured", 501);
    const order = await Order.findById(req.body.orderId);
    if (!order) throw new AppError("Order not found", 404);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      success_url: `${env.CLIENT_URL}/orders/${order._id}?paid=1`,
      cancel_url: `${env.CLIENT_URL}/checkout?cancelled=1`,
      line_items: (order.items as CheckoutItem[]).map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: "inr",
          unit_amount: Math.round(item.price * 100),
          product_data: { name: item.title ?? "Bazaarly item" }
        }
      })),
      metadata: { orderId: order._id.toString() }
    });
    res.json({ success: true, sessionId: session.id, url: session.url });
  } catch (error) {
    next(error);
  }
});

export default router;
