import mongoose from "mongoose";
import { connectDatabase } from "./config/db.js";
import { Cart } from "./models/Cart.js";
import { Category } from "./models/Category.js";
import { Coupon } from "./models/Coupon.js";
import { Order } from "./models/Order.js";
import { Product } from "./models/Product.js";
import { Review } from "./models/Review.js";
import { User } from "./models/User.js";
import { Wishlist } from "./models/Wishlist.js";
import { logger } from "./utils/logger.js";

const img = (id: string, alt: string) => ({
  url: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`,
  alt
});

async function seed() {
  await connectDatabase();
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Review.deleteMany({}),
    Coupon.deleteMany({}),
    Cart.deleteMany({}),
    Wishlist.deleteMany({}),
    Order.deleteMany({})
  ]);

  const [admin, user] = await User.create([
    { name: "Admin", email: "admin@bazaarly.dev", password: "Admin@12345", role: "admin" },
    {
      name: "Rhea Kapoor",
      email: "rhea@example.com",
      password: "User@12345",
      phone: "9999999999",
      addresses: [
        {
          label: "Home",
          fullName: "Rhea Kapoor",
          phone: "9999999999",
          line1: "42 MG Road",
          city: "Bengaluru",
          state: "Karnataka",
          postalCode: "560001",
          isDefault: true
        }
      ]
    }
  ]);

  const categories = await Category.create([
    { name: "Mobiles", slug: "mobiles", featured: true, image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80" },
    { name: "Laptops", slug: "laptops", featured: true, image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80" },
    { name: "Fashion", slug: "fashion", featured: true, image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80" },
    { name: "Home", slug: "home", featured: true, image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=600&q=80" },
    { name: "Audio", slug: "audio", featured: true, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80" }
  ]);

  const bySlug = Object.fromEntries(categories.map((category) => [category.slug, category._id]));
  const products = await Product.create([
    {
      title: "PixelWave X1 5G",
      slug: "pixelwave-x1-5g",
      brand: "PixelWave",
      category: bySlug.mobiles,
      description: "A bright AMOLED phone with flagship speed, 5G performance, and all-day battery.",
      price: 28999,
      compareAtPrice: 34999,
      discountPercent: 17,
      stock: 38,
      sku: "MOB-PWX1",
      images: [img("photo-1598327105666-5b89351aff97", "Blue smartphone")],
      tags: ["mobile", "5g", "amoled"],
      ratingAverage: 4.6,
      ratingCount: 128,
      soldCount: 560,
      isFeatured: true,
      attributes: { RAM: "8 GB", Storage: "128 GB", Battery: "5000 mAh" }
    },
    {
      title: "AeroBook Pro 14",
      slug: "aerobook-pro-14",
      brand: "Aero",
      category: bySlug.laptops,
      description: "Thin productivity laptop with a crisp display, fast SSD, and quiet thermals.",
      price: 72990,
      compareAtPrice: 89990,
      discountPercent: 19,
      stock: 14,
      sku: "LAP-ABP14",
      images: [img("photo-1496181133206-80ce9b88a853", "Laptop on desk")],
      tags: ["laptop", "work", "portable"],
      ratingAverage: 4.7,
      ratingCount: 82,
      soldCount: 240,
      isFeatured: true,
      attributes: { Processor: "Intel Core Ultra 5", RAM: "16 GB", Storage: "512 GB SSD" }
    },
    {
      title: "NovaPods Max ANC",
      slug: "novapods-max-anc",
      brand: "Nova",
      category: bySlug.audio,
      description: "Wireless headphones with rich bass, active noise cancellation, and 40-hour playback.",
      price: 7999,
      compareAtPrice: 12999,
      discountPercent: 38,
      stock: 80,
      sku: "AUD-NPMAX",
      images: [img("photo-1505740420928-5e560c06d30e", "Headphones")],
      tags: ["audio", "headphones", "anc"],
      ratingAverage: 4.5,
      ratingCount: 310,
      soldCount: 1200,
      isFeatured: true
    },
    {
      title: "Urban Loom Cotton Jacket",
      slug: "urban-loom-cotton-jacket",
      brand: "Urban Loom",
      category: bySlug.fashion,
      description: "Structured everyday jacket made from breathable brushed cotton.",
      price: 2199,
      compareAtPrice: 3999,
      discountPercent: 45,
      stock: 64,
      sku: "FAS-ULJKT",
      images: [img("photo-1520975954732-35dd22299614", "Cotton jacket")],
      tags: ["fashion", "jacket", "cotton"],
      ratingAverage: 4.2,
      ratingCount: 59,
      soldCount: 188
    },
    {
      title: "LumaGlow Smart Lamp",
      slug: "lumaglow-smart-lamp",
      brand: "LumaGlow",
      category: bySlug.home,
      description: "Smart ambient lamp with warm dimming, app control, and scene presets.",
      price: 3499,
      compareAtPrice: 5999,
      discountPercent: 42,
      stock: 32,
      sku: "HOM-LGLAMP",
      images: [img("photo-1507473885765-e6ed057f782c", "Modern lamp")],
      tags: ["home", "lamp", "smart"],
      ratingAverage: 4.4,
      ratingCount: 76,
      soldCount: 340,
      isFeatured: true
    },
    {
      title: "StrideFlex Running Shoes",
      slug: "strideflex-running-shoes",
      brand: "StrideFlex",
      category: bySlug.fashion,
      description: "Lightweight running shoes with responsive cushioning and breathable mesh.",
      price: 4599,
      compareAtPrice: 6999,
      discountPercent: 34,
      stock: 51,
      sku: "FAS-SFRUN",
      images: [img("photo-1542291026-7eec264c27ff", "Running shoes")],
      tags: ["fashion", "shoes", "running"],
      ratingAverage: 4.3,
      ratingCount: 97,
      soldCount: 420
    }
  ]);

  await Review.create([
    { product: products[0]._id, user: user._id, rating: 5, title: "Excellent display", comment: "Fast, bright, and the battery easily lasts a day." },
    { product: products[2]._id, user: user._id, rating: 4, title: "Strong ANC", comment: "Great sound for the price and very comfortable." }
  ]);

  await Coupon.create([
    { code: "WELCOME10", type: "percentage", value: 10, minOrderValue: 999, maxDiscount: 750, isActive: true },
    { code: "FESTIVE500", type: "flat", value: 500, minOrderValue: 4999, isActive: true }
  ]);

  await Promise.all([
    Cart.create({ user: user._id, items: [{ product: products[0]._id, quantity: 1 }] }),
    Wishlist.create({ user: user._id, products: [products[1]._id, products[2]._id] })
  ]);

  logger.info("Seed complete", { admin: admin.email, user: user.email });
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  logger.error("Seed failed", { error });
  await mongoose.disconnect();
  process.exit(1);
});
