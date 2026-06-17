"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";

type Coupon = { _id: string; code: string; type: "percentage" | "flat"; value: number; minOrderValue: number; isActive: boolean };

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [form, setForm] = useState({ code: "", type: "percentage", value: "", minOrderValue: "0", maxDiscount: "" });

  useEffect(() => {
    api<{ coupons: Coupon[] }>("/coupons").then((data) => setCoupons(data.coupons)).catch(() => undefined);
  }, []);

  async function createCoupon(event: React.FormEvent) {
    event.preventDefault();
    try {
      const data = await api<{ coupon: Coupon }>("/coupons", { method: "POST", body: JSON.stringify({ ...form, value: Number(form.value), minOrderValue: Number(form.minOrderValue), maxDiscount: Number(form.maxDiscount || 0) }) });
      setCoupons([data.coupon, ...coupons]);
      toast.success("Coupon added");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Coupon save failed");
    }
  }

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-black">Discount Management</h1>
      <form onSubmit={createCoupon} className="mt-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-5">
        <input className="h-11 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" placeholder="Code" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} />
        <select className="h-11 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
          <option value="percentage">Percentage</option>
          <option value="flat">Flat</option>
        </select>
        <input className="h-11 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" placeholder="Value" value={form.value} onChange={(event) => setForm({ ...form, value: event.target.value })} />
        <input className="h-11 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" placeholder="Min order" value={form.minOrderValue} onChange={(event) => setForm({ ...form, minOrderValue: event.target.value })} />
        <button className="h-11 rounded-md bg-brand-blue font-bold text-white">Add coupon</button>
      </form>
      <div className="mt-6 grid gap-3">
        {coupons.map((coupon) => (
          <div key={coupon._id} className="grid gap-2 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-4">
            <span className="font-bold">{coupon.code}</span>
            <span>{coupon.type}</span>
            <span>{coupon.value}</span>
            <span>{coupon.isActive ? "Active" : "Paused"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
