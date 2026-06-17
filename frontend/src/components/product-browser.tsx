"use client";

import { useCallback, useEffect, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { ProductSkeletonGrid } from "@/components/skeletons";
import { api } from "@/lib/api";
import type { Category, Product } from "@/lib/types";

export function ProductBrowser() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [filters, setFilters] = useState({ search: "", category: "", brand: "", sort: "popular", min: "", max: "", rating: "" });
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Array<{ _id: string; count: number }>>([]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search), 280);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const load = useCallback(async (nextPage = 1, append = false) => {
    setLoading(true);
    const query = new URLSearchParams({ page: String(nextPage), limit: "8" });
    Object.entries({ ...filters, search: debouncedSearch }).forEach(([key, value]) => value && query.set(key, value));
    const data = await api<{ items: Product[]; pages: number; facets?: { brands: Array<{ _id: string; count: number }> } }>(`/products?${query}`);
    setProducts((current) => (append ? [...current, ...data.items] : data.items));
    setBrands(data.facets?.brands || []);
    setHasMore(nextPage < data.pages);
    setPage(nextPage);
    setLoading(false);
  }, [filters, debouncedSearch]);

  useEffect(() => {
    api<{ categories: Category[] }>("/categories").then((data) => setCategories(data.categories)).catch(() => undefined);
  }, []);

  useEffect(() => {
    load(1).catch(() => setLoading(false));
  }, [load]);

  useEffect(() => {
    if (filters.search.trim().length < 2) return setSuggestions([]);
    const timer = setTimeout(() => {
      api<{ items: Product[] }>(`/products/autocomplete?q=${encodeURIComponent(filters.search)}`)
        .then((data) => setSuggestions(data.items))
        .catch(() => setSuggestions([]));
    }, 180);
    return () => clearTimeout(timer);
  }, [filters.search]);

  return (
    <div className="container-page py-8">
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-black">Shop Products</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">Filter, sort and browse with infinite loading.</p>
        </div>
        <div className="flex items-center gap-2 text-sm font-bold text-brand-blue"><SlidersHorizontal size={18} />Smart filters</div>
      </div>
      <div className="mb-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-7">
        <div className="relative md:col-span-2">
          <input className="h-11 w-full rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" placeholder="Search" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
          {suggestions.length > 0 && (
            <div className="surface absolute left-0 right-0 top-12 z-20 overflow-hidden rounded-md">
              {suggestions.map((item) => (
                <button key={item._id} className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800" onClick={() => { setFilters({ ...filters, search: item.title }); setSuggestions([]); }}>{item.title}</button>
              ))}
            </div>
          )}
        </div>
        <select className="h-11 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          <option value="">All categories</option>
          {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
        </select>
        <select className="h-11 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" value={filters.brand} onChange={(e) => setFilters({ ...filters, brand: e.target.value })}>
          <option value="">All brands</option>
          {brands.map((brand) => <option key={brand._id} value={brand._id}>{brand._id} ({brand.count})</option>)}
        </select>
        <select className="h-11 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
          <option value="popular">Popular</option>
          <option value="newest">Newest</option>
          <option value="price_asc">Price low to high</option>
          <option value="price_desc">Price high to low</option>
          <option value="rating">Rating</option>
        </select>
        <input className="h-11 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" placeholder="Min price" value={filters.min} onChange={(e) => setFilters({ ...filters, min: e.target.value })} />
        <input className="h-11 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" placeholder="Max price" value={filters.max} onChange={(e) => setFilters({ ...filters, max: e.target.value })} />
        <select className="h-11 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" value={filters.rating} onChange={(e) => setFilters({ ...filters, rating: e.target.value })}>
          <option value="">Any rating</option>
          {[4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating}+ stars</option>)}
        </select>
      </div>
      {loading && !products.length ? <ProductSkeletonGrid /> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{products.map((product) => <ProductCard key={product._id} product={product} />)}</div>}
      {hasMore && (
        <div className="mt-8 text-center">
          <button onClick={() => load(page + 1, true)} className="h-11 rounded-md bg-slate-950 px-6 font-bold text-white dark:bg-white dark:text-slate-950">Load more</button>
        </div>
      )}
    </div>
  );
}
