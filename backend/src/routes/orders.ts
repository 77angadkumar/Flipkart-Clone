import { Router } from "express";
import { body } from "express-validator";
import { authorize, protect } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";
import { validate } from "../middleware/validate.js";
import { Cart } from "../models/Cart.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { Notification } from "../models/Notification.js";
import { emitOrderUpdate } from "../socket.js";
import { sendEmail } from "../utils/email.js";
import { priceItems } from "../services/orderTotals.js";

const router = Router();
router.use(protect);

router.get("/", async (req, res, next) => {
  try {
    const filter = req.user!.role === "admin" ? {} : { user: req.user!._id };
    const orders = await Order.find(filter).populate("user", "name email").sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "name email");
    if (!order) throw new AppError("Order not found", 404);
    if (req.user!.role !== "admin" && order.user._id.toString() !== req.user!._id.toString()) throw new AppError("Access denied", 403);
    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
});

router.post("/", body("address").isObject(), body("paymentProvider").optional().isIn(["cod", "razorpay", "stripe"]), validate, async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user!._id });
    if (!cart || !cart.items.length) throw new AppError("Cart is empty", 400);
    const totals = await priceItems(cart.items as unknown as Parameters<typeof priceItems>[0], req.body.couponCode);
    const order = await Order.create({
      orderNumber: `BZ${Date.now()}`,
      user: req.user!._id,
      items: totals.lines.map((line) => ({
        product: line.product._id,
        title: line.product.title,
        image: line.product.images?.[0]?.url,
        price: line.product.price,
        quantity: line.quantity
      })),
      address: req.body.address,
      subtotal: totals.subtotal,
      discount: totals.discount,
      shippingFee: totals.shippingFee,
      tax: totals.tax,
      total: totals.total,
      couponCode: req.body.couponCode,
      payment: { provider: req.body.paymentProvider || "cod", status: req.body.paymentProvider === "cod" ? "pending" : "pending" },
      statusHistory: [{ status: "placed", note: "Order placed" }]
    });

    await Promise.all([
      ...totals.lines.map((line) => Product.findByIdAndUpdate(line.product._id, { $inc: { stock: -line.quantity, soldCount: line.quantity } })),
      Cart.findOneAndUpdate({ user: req.user!._id }, { items: [], coupon: undefined }),
      Notification.create({ user: req.user!._id, type: "order_placed", title: "Order placed", message: `Order ${order.orderNumber} has been placed`, href: `/orders/${order._id}` }),
      sendEmail(req.user!.email, "Your Bazaarly order is placed", `<p>Order ${order.orderNumber} has been placed.</p>`)
    ]);
    emitOrderUpdate(req.user!._id.toString(), order._id.toString(), order);
    res.status(201).json({ success: true, order });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/status", authorize("admin"), body("status").notEmpty(), validate, async (req, res, next) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status, $push: { statusHistory: { status: req.body.status, note: req.body.note } } },
      { new: true }
    );
    if (!order) throw new AppError("Order not found", 404);
    if (["shipped", "delivered"].includes(req.body.status)) {
      await Notification.create({
        user: order.user,
        type: req.body.status === "delivered" ? "order_delivered" : "order_shipped",
        title: req.body.status === "delivered" ? "Order delivered" : "Order shipped",
        message: `Order ${order.orderNumber} is now ${String(req.body.status).replaceAll("_", " ")}`,
        href: `/orders/${order._id}`
      });
    }
    emitOrderUpdate(order.user.toString(), order._id.toString(), order);
    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
});

export default router;
