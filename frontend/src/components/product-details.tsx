"use client";

import { useEffect } from "react";
import { useState } from "react";
import { Maximize2, Pencil, ShieldCheck, Star, Trash2, Truck, X } from "lucide-react";
import toast from "react-hot-toast";
import { ProductCard } from "@/components/product-card";
import { StarRating } from "@/components/star-rating";
import { api, formatPrice } from "@/lib/api";
import type { Product, Review, ReviewStats } from "@/lib/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addToCart } from "@/store/slices/cartSlice";
import { rememberProduct } from "@/store/slices/recentSlice";

export function ProductDetails({ product, reviews }: { product: Product; reviews: Review[] }) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const recent = useAppSelector((state) => state.recent.items.filter((item) => item._id !== product._id));
  const [reviewList, setReviewList] = useState<Review[]>(reviews);
  const [reviewStats, setReviewStats] = useState<ReviewStats>({ average: product.ratingAverage, count: product.ratingCount, distribution: [5, 4, 3, 2, 1].map((rating) => ({ rating, count: reviews.filter((item) => item.rating === rating).length })) });
  const [review, setReview] = useState({ rating: "5", title: "", comment: "" });
  const [reviewSort, setReviewSort] = useState("newest");
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState(product.images?.[0]?.url || "");
  const [fullscreen, setFullscreen] = useState(false);
  const [related, setRelated] = useState<Product[]>([]);
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    dispatch(rememberProduct(product));
    api(`/users/me/recently-viewed/${product._id}`, { method: "POST" }).catch(() => undefined);
    api<{ items: Product[] }>(`/products/recommendations?category=${product.category?._id || ""}&exclude=${product._id}&tags=${product.tags?.join(",") || ""}`)
      .then((data) => setRelated(data.items))
      .catch(() => undefined);
  }, [dispatch, product]);

  useEffect(() => {
    api<{ reviews: Review[]; stats: ReviewStats }>(`/reviews/${product._id}?sort=${reviewSort}`)
      .then((data) => {
        setReviewList(data.reviews);
        setReviewStats(data.stats);
      })
      .catch(() => undefined);
  }, [product._id, reviewSort]);

  async function submitReview(event: React.FormEvent) {
    event.preventDefault();
    try {
      const data = await api<{ review: Review; stats: ReviewStats }>(editingReviewId ? `/reviews/${editingReviewId}` : "/reviews", {
        method: editingReviewId ? "PATCH" : "POST",
        body: JSON.stringify({ product: product._id, rating: Number(review.rating), title: review.title, comment: review.comment })
      });
      setReviewList([data.review, ...reviewList.filter((item) => item._id !== data.review._id)]);
      setReviewStats(data.stats);
      setReview({ rating: "5", title: "", comment: "" });
      setEditingReviewId(null);
      toast.success(editingReviewId ? "Review updated" : "Review submitted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Please login to review");
    }
  }

  async function deleteReview(reviewId: string) {
    try {
      const data = await api<{ stats: ReviewStats }>(`/reviews/${reviewId}`, { method: "DELETE" });
      setReviewList(reviewList.filter((item) => item._id !== reviewId));
      setReviewStats(data.stats);
      toast.success("Review deleted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Review delete failed");
    }
  }

  const stockLabel = product.stock <= 0 ? "Out of Stock" : product.stock <= 3 ? `Only ${product.stock} left` : "In stock";

  return (
    <div className="container-page py-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <img
              src={activeImage}
              alt={product.title}
              className={`aspect-square w-full rounded-md object-cover transition duration-300 ${zoom ? "scale-125" : ""}`}
              onMouseEnter={() => setZoom(true)}
              onMouseLeave={() => setZoom(false)}
            />
            <button className="absolute right-6 top-6 grid h-10 w-10 place-items-center rounded-md bg-white/90 shadow-sm dark:bg-slate-950/90" onClick={() => setFullscreen(true)} aria-label="Open image viewer"><Maximize2 size={18} /></button>
          </div>
          <div className="mt-3 flex gap-3 overflow-x-auto">
            {product.images?.map((image) => (
              <button key={image.url} onClick={() => setActiveImage(image.url)} className={`h-20 w-20 shrink-0 overflow-hidden rounded-md border ${activeImage === image.url ? "border-brand-blue" : "border-slate-200 dark:border-slate-800"}`}>
                <img src={image.url} alt={image.alt || product.title} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-brand-blue">{product.brand}</p>
          <h1 className="mt-2 text-4xl font-black">{product.title}</h1>
          <div className="mt-4 flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-brand-mint px-2 py-1 text-sm font-bold text-white"><Star size={15} fill="currentColor" />{product.ratingAverage}</span>
            <span className="text-slate-500">{product.ratingCount} ratings</span>
          </div>
          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-4xl font-black">{formatPrice(product.price)}</span>
            {product.compareAtPrice && <span className="text-lg text-slate-400 line-through">{formatPrice(product.compareAtPrice)}</span>}
            {!!product.discountPercent && <span className="font-bold text-brand-mint">{product.discountPercent}% off</span>}
          </div>
          <p className="mt-5 text-lg leading-8 text-slate-600 dark:text-slate-300">{product.description}</p>
          <div className={`mt-4 inline-flex rounded-md px-3 py-2 text-sm font-black ${product.stock <= 0 ? "bg-brand-coral text-white" : "bg-brand-mint text-white"}`}>{stockLabel}</div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-md border border-slate-200 p-4 dark:border-slate-800"><Truck className="mb-2 text-brand-blue" />Fast delivery and realtime tracking</div>
            <div className="rounded-md border border-slate-200 p-4 dark:border-slate-800"><ShieldCheck className="mb-2 text-brand-mint" />Secure payments and easy returns</div>
          </div>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <button disabled={product.stock <= 0} onClick={() => { dispatch(addToCart({ product })); toast.success("Added to cart"); }} className="h-12 rounded-md bg-brand-blue font-black text-white disabled:cursor-not-allowed disabled:bg-slate-400">Add to cart</button>
            <button disabled={product.stock <= 0} onClick={() => { dispatch(addToCart({ product })); window.location.href = "/checkout"; }} className="h-12 rounded-md bg-brand-yellow font-black text-slate-950 disabled:cursor-not-allowed disabled:bg-slate-300">Buy now</button>
          </div>
        </div>
      </div>
      <section className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-black">Ratings and Reviews</h2>
          <select className="h-10 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" value={reviewSort} onChange={(event) => setReviewSort(event.target.value)}>
            <option value="newest">Newest</option>
            <option value="highest">Highest rating</option>
            <option value="lowest">Lowest rating</option>
            <option value="helpful">Most helpful</option>
          </select>
        </div>
        <div className="mt-4 grid gap-4 rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-[220px_1fr]">
          <div>
            <div className="text-5xl font-black">{reviewStats.average || 0}</div>
            <StarRating value={reviewStats.average || 0} />
            <p className="mt-2 text-sm text-slate-500">{reviewStats.count} total reviews</p>
          </div>
          <div className="space-y-2">
            {reviewStats.distribution.map((row) => (
              <div key={row.rating} className="grid grid-cols-[56px_1fr_40px] items-center gap-3 text-sm">
                <span>{row.rating} star</span>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className="h-full rounded-full bg-brand-yellow" style={{ width: `${reviewStats.count ? (row.count / reviewStats.count) * 100 : 0}%` }} />
                </div>
                <span>{row.count}</span>
              </div>
            ))}
          </div>
        </div>
        <form onSubmit={submitReview} className="mt-4 grid gap-3 rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-[120px_1fr]">
          <select className="h-11 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" value={review.rating} onChange={(event) => setReview({ ...review, rating: event.target.value })}>
            {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}
          </select>
          <input className="h-11 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" placeholder="Review title" value={review.title} onChange={(event) => setReview({ ...review, title: event.target.value })} />
          <textarea className="min-h-24 rounded-md border border-slate-200 bg-transparent p-3 dark:border-slate-700 md:col-span-2" placeholder="Share your experience" value={review.comment} onChange={(event) => setReview({ ...review, comment: event.target.value })} />
          <button className="h-11 rounded-md bg-brand-blue px-5 font-bold text-white md:col-span-2">{editingReviewId ? "Update review" : "Submit review"}</button>
        </form>
        <div className="mt-4 grid gap-4">
          {reviewList.map((review) => (
            <div key={review._id} className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <StarRating value={review.rating} size={16} />
                  <div className="mt-1 font-bold">{review.title || `${review.rating} star review`}</div>
                </div>
                {user && review.user?._id === (user._id || user.id) && (
                  <div className="flex gap-2">
                    <button type="button" className="grid h-9 w-9 place-items-center rounded-md border border-slate-200 dark:border-slate-700" onClick={() => { setEditingReviewId(review._id); setReview({ rating: String(review.rating), title: review.title || "", comment: review.comment }); }} aria-label="Edit review"><Pencil size={16} /></button>
                    <button type="button" className="grid h-9 w-9 place-items-center rounded-md bg-brand-coral text-white" onClick={() => deleteReview(review._id)} aria-label="Delete review"><Trash2 size={16} /></button>
                  </div>
                )}
              </div>
              <p className="mt-2 text-slate-600 dark:text-slate-400">{review.comment}</p>
              <p className="mt-2 text-sm text-slate-500">By {review.user?.name || "Verified buyer"}</p>
            </div>
          ))}
        </div>
      </section>
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 text-2xl font-black">Related products</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.slice(0, 4).map((item) => <ProductCard key={item._id} product={item} />)}</div>
        </section>
      )}
      {related.length > 1 && (
        <section className="mt-12 rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-2xl font-black">Frequently bought together</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[product, ...related.slice(0, 2)].map((item) => <ProductCard key={item._id} product={item} />)}
          </div>
        </section>
      )}
      {recent.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 text-2xl font-black">Recently Viewed</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{recent.map((item) => <ProductCard key={item._id} product={item} />)}</div>
        </section>
      )}
      {fullscreen && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950/90 p-4">
          <button className="absolute right-6 top-6 grid h-11 w-11 place-items-center rounded-md bg-white text-slate-950" onClick={() => setFullscreen(false)} aria-label="Close viewer"><X /></button>
          <img src={activeImage} alt={product.title} className="max-h-[88vh] max-w-full rounded-lg object-contain" />
        </div>
      )}
    </div>
  );
}
