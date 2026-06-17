import Link from "next/link";
import type { Category } from "@/lib/types";

export function CategoryStrip({ categories }: { categories: Category[] }) {
  return (
    <section className="container-page -mt-8 relative z-10">
      <div className="grid gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-5">
        {categories.map((category) => (
          <Link key={category._id} href={`/products?category=${category._id}`} className="flex items-center gap-3 rounded-md p-3 hover:bg-slate-50 dark:hover:bg-slate-800">
            <img src={category.image} alt={category.name} className="h-14 w-14 rounded-md object-cover" />
            <span className="font-bold">{category.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
