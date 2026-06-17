import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, text: true },
    slug: { type: String, required: true, unique: true, index: true },
    brand: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    images: [{ url: String, publicId: String, alt: String }],
    price: { type: Number, required: true },
    compareAtPrice: Number,
    discountPercent: { type: Number, default: 0 },
    stock: { type: Number, required: true, min: 0 },
    sku: { type: String, required: true, unique: true },
    attributes: { type: Map, of: String },
    tags: [String],
    ratingAverage: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    soldCount: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

productSchema.index({ title: "text", brand: "text", tags: "text" });
productSchema.index({ price: 1, ratingAverage: -1 });

export const Product = mongoose.model("Product", productSchema);
