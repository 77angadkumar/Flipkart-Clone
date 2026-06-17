import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    audience: { type: String, enum: ["user", "admin", "all"], default: "user", index: true },
    type: {
      type: String,
      enum: ["order_placed", "order_shipped", "order_delivered", "review_received", "announcement"],
      required: true
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    href: String,
    readAt: Date,
    metadata: { type: Map, of: String }
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, readAt: 1, createdAt: -1 });

export const Notification = mongoose.model("Notification", notificationSchema);
