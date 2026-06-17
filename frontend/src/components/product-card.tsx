"use client";

import Link from "next/link";
import { Heart, ShoppingCart, Star } from "lucide-react";
import toast from "react-hot-toast";
import { formatPrice } from "@/lib/api";
import type { Product } from "@/lib/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addToCart } from "@/store/slices/cartSlice";
import { toggleWishlist } from "@/store/slices/wishlistSlice";

export function ProductCard({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const wished = useAppSelector((state) => state.wishlist.ids.includes(product._id));

  return (
    <article className="group overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-square bg-slate-100 dark:bg-slate-800">
          <img src={product.images?.[0]?.url} alt={product.images?.[0]?.alt || product.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
          {!!product.discountPercent && <span className="absolute left-3 top-3 rounded-md bg-brand-yellow px-2 py-1 text-xs font-black text-slate-950">{product.discountPercent}% OFF</span>}
          {product.stock <= 0 && <span className="absolute inset-x-3 bottom-3 rounded-md bg-slate-950/85 px-2 py-1 text-center text-xs font-black text-white">Out of stock</span>}
          {product.stock > 0 && product.stock <= 3 && <span className="absolute bottom-3 left-3 rounded-md bg-brand-coral px-2 py-1 text-xs font-black text-white">Only {product.stock} left</span>}
        </div>
      </Link>
      <div className="space-y-3 p-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">{product.brand}</p>
          <Link href={`/products/${product.slug}`} className="mt-1 line-clamp-2 min-h-10 font-semibold hover:text-brand-blue">{product.title}</Link>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-1 rounded-md bg-brand-mint px-2 py-1 text-xs font-bold text-white"><Star size={13} fill="currentColor" />{product.ratingAverage}</span>
          <span className="text-slate-500">({product.ratingCount})</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-black">{formatPrice(product.price)}</span>
          {product.compareAtPrice && <span className="text-sm text-slate-400 line-through">{formatPrice(product.compareAtPrice)}</span>}
        </div>
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <button
            onClick={() => {
              if (product.stock <= 0) return toast.error("Out of stock");
              dispatch(addToCart({ product }));
              toast.success("Added to cart");
            }}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-brand-blue px-3 text-sm font-bold text-white hover:bg-blue-700"
          >
            <ShoppingCart size={17} /> Add
          </button>
          <button
            onClick={() => dispatch(toggleWishlist(product))}
            className="grid h-10 w-10 place-items-center rounded-md border border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            aria-label="Wishlist"
          >
            <Heart size={18} fill={wished ? "currentColor" : "none"} className={wished ? "text-brand-coral" : ""} />
          </button>
        </div>
      </div>
    </article>
  );
}
