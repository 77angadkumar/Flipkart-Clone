"use client";

import { ProductCard } from "@/components/product-card";
import { SectionHeading } from "@/components/section-heading";
import { useAppSelector } from "@/store/hooks";

export function RecentlyViewedSection() {
  const items = useAppSelector((state) => state.recent.items);
  if (items.length === 0) return null;

  return (
    <section className="container-page mt-12">
      <SectionHeading title="Recently Viewed" href="/products" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.slice(0, 4).map((product) => <ProductCard key={product._id} product={product} />)}
      </div>
    </section>
  );
}
