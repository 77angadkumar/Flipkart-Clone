"use client";

import Link from "next/link";
import { Heart, Share2, ShoppingCart } from "lucide-react";
import toast from "react-hot-toast";
import { ProductCard } from "@/components/product-card";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addToCart } from "@/store/slices/cartSlice";
import { removeWishlist } from "@/store/slices/wishlistSlice";

export default function WishlistPage() {
  const dispatch = useAppDispatch();
  const { ids, items } = useAppSelector((state) => state.wishlist);

  async function shareWishlist() {
    const text = `My Bazaarly wishlist: ${items.map((item) => item.title).join(", ")}`;
    if (navigator.share) await navigator.share({ title: "Bazaarly Wishlist", text, url: window.location.href });
    else {
      await navigator.clipboard.writeText(text);
      toast.success("Wishlist copied");
    }
  }

  return (
    <div className="container-page py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-black">Wishlist</h1>
        {items.length > 0 && <button onClick={shareWishlist} className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-200 px-4 font-bold dark:border-slate-700"><Share2 size={17} />Share</button>}
      </div>
      {items.length === 0 && <div className="mt-6 rounded-lg border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <Heart className="mx-auto text-brand-coral" size={36} />
        <p className="mt-3 font-bold">{ids.length} saved product{ids.length === 1 ? "" : "s"}</p>
        <p className="mt-2 text-slate-600 dark:text-slate-400">Saved products are tracked locally and can sync with the API after login.</p>
        <Link href="/products" className="mt-5 inline-flex h-11 items-center rounded-md bg-brand-blue px-5 font-bold text-white">Continue shopping</Link>
      </div>}
      {items.length > 0 && (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((product) => (
            <div key={product._id} className="space-y-3">
              <ProductCard product={product} />
              <div className="grid grid-cols-2 gap-2">
                <button className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-brand-yellow font-black text-slate-950" onClick={() => { dispatch(addToCart({ product })); dispatch(removeWishlist(product._id)); toast.success("Moved to cart"); }}><ShoppingCart size={16} />Move</button>
                <button className="h-10 rounded-md border border-slate-200 font-bold dark:border-slate-700" onClick={() => dispatch(removeWishlist(product._id))}>Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
