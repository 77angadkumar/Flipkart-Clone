"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import type { Category } from "@/lib/types";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({ name: "", slug: "", image: "", description: "" });
  const formFields = Object.keys(form) as Array<keyof typeof form>;

  useEffect(() => {
    api<{ categories: Category[] }>("/categories").then((data) => setCategories(data.categories)).catch(() => undefined);
  }, []);

  async function createCategory(event: React.FormEvent) {
    event.preventDefault();
    try {
      const data = await api<{ category: Category }>("/categories", { method: "POST", body: JSON.stringify(form) });
      setCategories([data.category, ...categories]);
      toast.success("Category added");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Category save failed");
    }
  }

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-black">Manage Categories</h1>
      <form onSubmit={createCategory} className="mt-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-4">
        {formFields.map((key) => (
          <input key={key} className="h-11 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" placeholder={key} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} />
        ))}
        <button className="h-11 rounded-md bg-brand-blue font-bold text-white md:col-span-4">Add category</button>
      </form>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {categories.map((category) => (
          <div key={category._id} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            {category.image && <img src={category.image} alt={category.name} className="h-14 w-14 rounded-md object-cover" />}
            <div>
              <div className="font-bold">{category.name}</div>
              <div className="text-sm text-slate-500">{category.slug}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
