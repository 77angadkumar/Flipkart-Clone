"use client";

import { Star } from "lucide-react";

export function StarRating({ value, size = 18 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          fill={star <= Math.round(value) ? "currentColor" : "none"}
          className={star <= Math.round(value) ? "text-brand-yellow" : "text-slate-300"}
        />
      ))}
    </span>
  );
}
