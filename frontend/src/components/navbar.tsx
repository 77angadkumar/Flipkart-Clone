"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Heart, Menu, Moon, Search, ShoppingCart, Sun, UserRound, X } from "lucide-react";
import { NotificationBell } from "@/components/notification-bell";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { useAppSelector } from "@/store/hooks";

export function Navbar() {
  const { setTheme, resolvedTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [open, setOpen] = useState(false);
  const cartCount = useAppSelector((state) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0));
  const wishCount = useAppSelector((state) => state.wishlist.ids.length);
  const user = useAppSelector((state) => state.auth.user);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.trim().length < 2) return setSuggestions([]);
      try {
        const data = await api<{ items: Product[] }>(`/products/autocomplete?q=${encodeURIComponent(query)}`);
        setSuggestions(data.items);
      } catch {
        setSuggestions([]);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const nav = (
    <>
      <Link href="/products" className="font-medium hover:text-brand-blue">Products</Link>
      <Link href="/orders" className="font-medium hover:text-brand-blue">Orders</Link>
      {user?.role === "admin" && <Link href="/admin" className="font-medium hover:text-brand-blue">Admin</Link>}
    </>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90">
      <div className="container-page flex h-16 items-center gap-4">
        <button className="rounded-md p-2 md:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
          <Menu size={22} />
        </button>
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-blue text-lg font-black text-white">B</span>
          <span className="hidden text-xl font-black tracking-normal sm:block">Bazaarly</span>
        </Link>
        <div className="relative flex-1">
          <div className="flex h-11 items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 dark:border-slate-800 dark:bg-slate-900">
            <Search size={18} className="text-slate-500" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && query) window.location.href = `/products?search=${encodeURIComponent(query)}`;
              }}
              className="w-full bg-transparent text-sm outline-none"
              placeholder="Search for products, brands and more"
            />
          </div>
          {suggestions.length > 0 && (
            <div className="surface absolute left-0 right-0 top-12 overflow-hidden rounded-md">
              {suggestions.map((item) => (
                <Link key={item._id} href={`/products/${item.slug}`} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800">
                  <img src={item.images?.[0]?.url} alt={item.title} className="h-10 w-10 rounded-md object-cover" />
                  <span className="text-sm font-medium">{item.title}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
        <nav className="hidden items-center gap-6 text-sm md:flex">{nav}</nav>
        <button className="rounded-md p-2 hover:bg-slate-100 dark:hover:bg-slate-900" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")} aria-label="Toggle theme">
          {resolvedTheme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <NotificationBell />
        <Link href="/wishlist" className="relative rounded-md p-2 hover:bg-slate-100 dark:hover:bg-slate-900" aria-label="Wishlist">
          <Heart size={20} />
          {wishCount > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-brand-coral px-1.5 text-[10px] font-bold text-white">{wishCount}</span>}
        </Link>
        <Link href="/cart" className="relative rounded-md p-2 hover:bg-slate-100 dark:hover:bg-slate-900" aria-label="Cart">
          <ShoppingCart size={20} />
          {cartCount > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-brand-blue px-1.5 text-[10px] font-bold text-white">{cartCount}</span>}
        </Link>
        <Link href={user ? "/profile" : "/login"} className="rounded-md p-2 hover:bg-slate-100 dark:hover:bg-slate-900" aria-label="Account">
          <UserRound size={20} />
        </Link>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 md:hidden">
          <div className="h-full w-72 bg-white p-5 dark:bg-slate-950">
            <button className="ml-auto block rounded-md p-2" onClick={() => setOpen(false)} aria-label="Close menu"><X /></button>
            <nav className="mt-6 grid gap-5">{nav}</nav>
          </div>
        </div>
      )}
    </header>
  );
}
