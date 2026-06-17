"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, Boxes, IndianRupee, Users, type LucideIcon } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api, formatPrice } from "@/lib/api";

type Dashboard = {
  metrics: { revenue: number; orders: number; users: number; products: number; lowStockCount: number };
  lowStock: Array<{ _id: string; title: string; sku: string; stock: number }>;
  sales: Array<{ _id: string; revenue: number; count: number }>;
  topProducts: Array<{ _id: string; title: string; soldCount: number; stock: number; price: number }>;
  topCategories: Array<{ _id: string; products: number; sold: number }>;
  userGrowth: Array<{ _id: string; count: number }>;
};

export default function AdminPage() {
  const [data, setData] = useState<Dashboard | null>(null);

  useEffect(() => {
    api<Dashboard>("/admin/dashboard").then(setData).catch(() => undefined);
  }, []);

  const metrics = data?.metrics || { revenue: 0, orders: 0, users: 0, products: 0, lowStockCount: 0 };
  const cards: Array<[string, string, LucideIcon]> = [
    ["Revenue", formatPrice(metrics.revenue), IndianRupee],
    ["Orders", String(metrics.orders), BarChart3],
    ["Users", String(metrics.users), Users],
    ["Products", String(metrics.products), Boxes]
  ];

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-black">Admin Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([label, value, Icon]) => (
          <div key={label} className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <Icon className="text-brand-blue" />
            <p className="mt-4 text-sm text-slate-500">{String(label)}</p>
            <p className="text-2xl font-black">{String(value)}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xl font-black">Revenue Trend</h2>
          <div className="mt-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.sales || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value) => formatPrice(Number(value))} />
                <Line type="monotone" dataKey="revenue" stroke="#2874f0" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xl font-black">Orders Trend</h2>
          <div className="mt-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.sales || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#22c55e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xl font-black">User Growth</h2>
          <div className="mt-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.userGrowth || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#ff9f00" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xl font-black">Inventory Watch ({metrics.lowStockCount})</h2>
          <div className="mt-5 space-y-3">
            {(data?.lowStock || []).map((item) => (
              <div key={item._id} className="flex justify-between rounded-md bg-slate-50 p-3 dark:bg-slate-800">
                <span className="font-bold">{item.title}</span>
                <span>{item.stock} left</span>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xl font-black">Top Products</h2>
          <div className="mt-5 space-y-3">
            {(data?.topProducts || []).map((item) => (
              <div key={item._id} className="flex justify-between rounded-md bg-slate-50 p-3 text-sm dark:bg-slate-800">
                <span className="font-bold">{item.title}</span>
                <span>{item.soldCount} sold</span>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xl font-black">Top Categories</h2>
          <div className="mt-5 space-y-3">
            {(data?.topCategories || []).map((item) => (
              <div key={item._id} className="flex justify-between rounded-md bg-slate-50 p-3 text-sm dark:bg-slate-800">
                <span className="font-bold">{item._id}</span>
                <span>{item.sold} sold</span>
              </div>
            ))}
          </div>
        </section>
      </div>
      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-xl font-black">Management APIs</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {[
            ["Products", "/admin/products"],
            ["Categories", "/admin/categories"],
            ["Orders", "/admin/orders"],
            ["Users", "/admin/users"],
            ["Discounts", "/admin/coupons"]
          ].map(([label, href]) => (
            <Link key={href} href={href} className="rounded-md bg-slate-100 px-4 py-2 font-bold hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700">{label}</Link>
          ))}
        </div>
      </div>
    </div>
  );
}
