import { CategoryStrip } from "@/components/category-strip";
import { HeroCarousel } from "@/components/hero-carousel";
import { ProductCard } from "@/components/product-card";
import { RecentlyViewedSection } from "@/components/recently-viewed-section";
import { SectionHeading } from "@/components/section-heading";
import { api } from "@/lib/api";
import type { Category, Product } from "@/lib/types";

async function getHomeData() {
  try {
    const [products, categories] = await Promise.all([
      api<{ items: Product[] }>("/products?limit=12&sort=popular"),
      api<{ categories: Category[] }>("/categories")
    ]);
    return { products: products.items, categories: categories.categories };
  } catch {
    return { products: [], categories: [] };
  }
}

export default async function HomePage() {
  const { products, categories } = await getHomeData();

  return (
    <>
      <HeroCarousel />
      <CategoryStrip categories={categories} />
      <section className="container-page mt-12">
        <SectionHeading title="Flash Sale" href="/products?sort=price_asc" />
        <div className="mb-5 rounded-lg bg-slate-950 p-5 text-white dark:bg-white dark:text-slate-950">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-brand-yellow">Limited time</p>
              <h2 className="text-2xl font-black">Deals ending soon</h2>
            </div>
            <span className="rounded-md bg-brand-yellow px-3 py-2 text-sm font-black text-slate-950">Extra 10% with WELCOME10</span>
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 4).map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      </section>
      <section className="container-page mt-12">
        <SectionHeading title="Trending Products" href="/products?sort=popular" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(4, 8).map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      </section>
      <section className="container-page mt-12">
        <SectionHeading title="Recommended Products" href="/products?sort=rating" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(8, 12).map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      </section>
      <section className="container-page mt-12 grid gap-5 lg:grid-cols-3">
        {[
          ["Bank offer", "10% instant discount on selected cards"],
          ["Fast delivery", "Priority shipping for metro cities"],
          ["Assured picks", "Quality checked bestsellers with easy returns"]
        ].map(([title, copy]) => (
          <div key={title} className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-xl font-black">{title}</h3>
            <p className="mt-2 text-slate-600 dark:text-slate-400">{copy}</p>
          </div>
        ))}
      </section>
      <section className="container-page mt-12">
        <SectionHeading title="Featured Brands" href="/products" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[...new Set(products.map((product) => product.brand))].slice(0, 5).map((brand) => (
            <a key={brand} href={`/products?brand=${encodeURIComponent(brand)}`} className="rounded-lg border border-slate-200 bg-white p-5 text-center text-lg font-black transition hover:-translate-y-1 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900">{brand}</a>
          ))}
        </div>
      </section>
      <RecentlyViewedSection />
    </>
  );
}
