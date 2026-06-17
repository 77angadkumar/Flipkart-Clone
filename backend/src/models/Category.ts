import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    image: String,
    featured: { type: Boolean, default: false },
    description: String
  },
  { timestamps: true }
);

export const Category = mongoose.model("Category", categorySchema);
