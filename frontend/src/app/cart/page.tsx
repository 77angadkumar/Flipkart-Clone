"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/api";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { updateQuantity } from "@/store/slices/cartSlice";

export default function CartPage() {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.cart.items);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-black">Cart</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-4">
          {items.length === 0 && <div className="rounded-lg border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">Your cart is empty.</div>}
          {items.map((item) => (
            <div key={item.product._id} className="grid gap-4 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-[120px_1fr_auto]">
              <img src={item.product.images?.[0]?.url} alt={item.product.title} className="h-28 w-28 rounded-md object-cover" />
              <div>
                <h2 className="font-bold">{item.product.title}</h2>
                <p className="mt-1 text-sm text-slate-500">{item.product.brand}</p>
                <div className="mt-4 inline-flex overflow-hidden rounded-md border border-slate-200 dark:border-slate-700">
                  <button className="h-9 w-9" onClick={() => dispatch(updateQuantity({ productId: item.product._id, quantity: item.quantity - 1 }))}>-</button>
                  <span className="grid h-9 w-10 place-items-center">{item.quantity}</span>
                  <button className="h-9 w-9" onClick={() => dispatch(updateQuantity({ productId: item.product._id, quantity: item.quantity + 1 }))}>+</button>
                </div>
              </div>
              <div className="text-right">
                <div className="font-black">{formatPrice(item.product.price * item.quantity)}</div>
                <button className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-coral" onClick={() => dispatch(updateQuantity({ productId: item.product._id, quantity: 0 }))}><Trash2 size={16} />Remove</button>
              </div>
            </div>
          ))}
        </div>
        <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xl font-black">Price Details</h2>
          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{subtotal > 999 ? "Free" : formatPrice(49)}</span></div>
            <div className="flex justify-between font-black"><span>Total</span><span>{formatPrice(subtotal + (subtotal > 999 || subtotal === 0 ? 0 : 49))}</span></div>
          </div>
          <Link href="/checkout" className="mt-5 grid h-12 place-items-center rounded-md bg-brand-yellow font-black text-slate-950">Checkout</Link>
        </aside>
      </div>
    </div>
  );
}
