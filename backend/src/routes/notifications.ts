import { Router } from "express";
import { body } from "express-validator";
import { authorize, protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { Notification } from "../models/Notification.js";

const router = Router();
router.use(protect);

router.get("/", async (req, res, next) => {
  try {
    const filter = {
      $or: [
        { user: req.user!._id },
        { audience: "all" },
        ...(req.user!.role === "admin" ? [{ audience: "admin" }] : [])
      ]
    };
    const [notifications, unreadCount] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).limit(30),
      Notification.countDocuments({ ...filter, readAt: undefined })
    ]);
    res.json({ success: true, notifications, unreadCount });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/read", async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, $or: [{ user: req.user!._id }, { audience: "all" }, { audience: req.user!.role }] },
      { readAt: new Date() },
      { new: true }
    );
    res.json({ success: true, notification });
  } catch (error) {
    next(error);
  }
});

router.patch("/read-all", async (req, res, next) => {
  try {
    await Notification.updateMany(
      { $or: [{ user: req.user!._id }, { audience: "all" }, { audience: req.user!.role }] },
      { readAt: new Date() }
    );
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

router.post(
  "/announcement",
  authorize("admin"),
  body("title").notEmpty(),
  body("message").notEmpty(),
  validate,
  async (req, res, next) => {
    try {
      const notification = await Notification.create({
        audience: req.body.audience || "all",
        type: "announcement",
        title: req.body.title,
        message: req.body.message,
        href: req.body.href
      });
      res.status(201).json({ success: true, notification });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
