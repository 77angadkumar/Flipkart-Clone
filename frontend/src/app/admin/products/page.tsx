"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Pencil, Save, Trash2, X } from "lucide-react";
import { api, formatPrice } from "@/lib/api";
import type { Product } from "@/lib/types";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState({ title: "", slug: "", brand: "", category: "", description: "", price: "", stock: "", sku: "", images: "" });
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState({ title: "", price: "", stock: "" });
  const formFields = Object.keys(form) as Array<keyof typeof form>;

  useEffect(() => {
    api<{ items: Product[] }>("/products?limit=48").then((data) => setProducts(data.items)).catch(() => undefined);
  }, []);

  async function createProduct(event: React.FormEvent) {
    event.preventDefault();
    try {
      const body = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
        images: form.images ? [{ url: form.images, alt: form.title }] : []
      };
      const data = await api<{ product: Product }>("/products", { method: "POST", body: JSON.stringify(body) });
      setProducts([data.product, ...products]);
      toast.success("Product added");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Product save failed");
    }
  }

  async function saveProduct(productId: string) {
    try {
      const data = await api<{ product: Product }>(`/products/${productId}`, {
        method: "PATCH",
        body: JSON.stringify({ title: draft.title, price: Number(draft.price), stock: Number(draft.stock) })
      });
      setProducts(products.map((product) => (product._id === productId ? data.product : product)));
      setEditing(null);
      toast.success("Product updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Product update failed");
    }
  }

  async function deleteProduct(productId: string) {
    try {
      await api(`/products/${productId}`, { method: "DELETE" });
      setProducts(products.filter((product) => product._id !== productId));
      toast.success("Product removed");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Product delete failed");
    }
  }

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-black">Manage Products</h1>
      <form onSubmit={createProduct} className="mt-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-3">
        {formFields.map((key) => (
          <input key={key} className="h-11 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" placeholder={key} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
        ))}
        <button className="h-11 rounded-md bg-brand-blue font-bold text-white md:col-span-3">Add product</button>
      </form>
      <div className="mt-6 grid gap-3">
        {products.map((product) => (
          <div key={product._id} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-[1.4fr_0.8fr_0.7fr_0.7fr_auto]">
            {editing === product._id ? (
              <>
                <input className="h-10 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
                <span>{product.sku}</span>
                <input className="h-10 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} />
                <input className="h-10 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" value={draft.stock} onChange={(event) => setDraft({ ...draft, stock: event.target.value })} />
                <div className="flex gap-2">
                  <button type="button" onClick={() => saveProduct(product._id)} className="grid h-10 w-10 place-items-center rounded-md bg-brand-blue text-white" aria-label="Save"><Save size={17} /></button>
                  <button type="button" onClick={() => setEditing(null)} className="grid h-10 w-10 place-items-center rounded-md border border-slate-200 dark:border-slate-700" aria-label="Cancel"><X size={17} /></button>
                </div>
              </>
            ) : (
              <>
                <span className="font-bold">{product.title}</span>
                <span>{product.sku}</span>
                <span>{formatPrice(product.price)}</span>
                <span>{product.stock} in stock</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => { setEditing(product._id); setDraft({ title: product.title, price: String(product.price), stock: String(product.stock) }); }} className="grid h-10 w-10 place-items-center rounded-md border border-slate-200 dark:border-slate-700" aria-label="Edit"><Pencil size={17} /></button>
                  <button type="button" onClick={() => deleteProduct(product._id)} className="grid h-10 w-10 place-items-center rounded-md bg-brand-coral text-white" aria-label="Delete"><Trash2 size={17} /></button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
