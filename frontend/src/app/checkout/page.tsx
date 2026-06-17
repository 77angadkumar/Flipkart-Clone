"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { api, formatPrice } from "@/lib/api";
import type { Address } from "@/lib/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { applyCoupon, clearCart } from "@/store/slices/cartSlice";

export default function CheckoutPage() {
  const dispatch = useAppDispatch();
  const { items, coupon } = useAppSelector((state) => state.cart);
  const [address, setAddress] = useState<Required<Pick<Address, "label" | "fullName" | "phone" | "line1" | "city" | "state" | "postalCode" | "country">>>({ label: "Home", fullName: "", phone: "", line1: "", city: "", state: "", postalCode: "", country: "India" });
  const [code, setCode] = useState("");
  const addressFields = (Object.keys(address) as Array<keyof typeof address>).filter((key) => key !== "country");
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discount = coupon === "WELCOME10" ? Math.min(subtotal * 0.1, 750) : coupon === "FESTIVE500" ? 500 : 0;
  const total = Math.max(0, subtotal - discount + (subtotal - discount > 999 ? 0 : 49) + Math.round((subtotal - discount) * 0.05));

  async function placeOrder(provider: "cod" | "razorpay" | "stripe") {
    try {
      const data = await api<{ order: { _id: string } }>("/orders", { method: "POST", body: JSON.stringify({ address, couponCode: coupon, paymentProvider: provider }) });
      if (provider === "stripe") {
        const session = await api<{ url?: string }>("/payments/stripe/session", { method: "POST", body: JSON.stringify({ orderId: data.order._id }) });
        if (session.url) {
          window.location.href = session.url;
          return;
        }
      }
      if (provider === "razorpay") {
        await api("/payments/razorpay/order", { method: "POST", body: JSON.stringify({ orderId: data.order._id }) });
        toast.success("Razorpay order created. Complete payment from your Razorpay checkout integration.");
      }
      dispatch(clearCart());
      toast.success("Order placed");
      window.location.href = `/orders/${data.order._id}`;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Order failed");
    }
  }

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-black">Checkout</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xl font-black">Delivery Address</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {addressFields.map((key) => (
              <input key={key} className="h-12 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" placeholder={key} value={address[key]} onChange={(e) => setAddress({ ...address, [key]: e.target.value })} />
            ))}
          </div>
          <h2 className="mt-8 text-xl font-black">Payment</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <button onClick={() => placeOrder("cod")} className="h-12 rounded-md border border-slate-200 font-bold dark:border-slate-700">Cash on delivery</button>
            <button onClick={() => placeOrder("razorpay")} className="h-12 rounded-md bg-brand-blue font-bold text-white">Razorpay</button>
            <button onClick={() => placeOrder("stripe")} className="h-12 rounded-md bg-slate-950 font-bold text-white dark:bg-white dark:text-slate-950">Stripe</button>
          </div>
        </div>
        <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xl font-black">Order Summary</h2>
          <div className="mt-4 space-y-3">
            {items.map((item) => <div key={item.product._id} className="flex justify-between text-sm"><span>{item.product.title} x {item.quantity}</span><span>{formatPrice(item.product.price * item.quantity)}</span></div>)}
          </div>
          <div className="mt-5 flex gap-2">
            <input className="h-11 min-w-0 flex-1 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" placeholder="Coupon" value={code} onChange={(e) => setCode(e.target.value)} />
            <button onClick={() => dispatch(applyCoupon(code))} className="h-11 rounded-md bg-brand-yellow px-4 font-black text-slate-950">Apply</button>
          </div>
          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between"><span>Discount</span><span>-{formatPrice(discount)}</span></div>
            <div className="flex justify-between font-black"><span>Total</span><span>{formatPrice(total)}</span></div>
          </div>
        </aside>
      </div>
    </div>
  );
}
