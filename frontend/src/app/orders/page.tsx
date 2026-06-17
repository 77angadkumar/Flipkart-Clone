"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { api, formatPrice } from "@/lib/api";

type Order = { _id: string; orderNumber: string; status: string; total: number; createdAt: string };

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    api<{ orders: Order[] }>("/orders").then((data) => setOrders(data.orders)).catch(() => setOrders([]));
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000");
    socket.on("order:update", (updated: Order) => setOrders((current) => current.map((order) => (order._id === updated._id ? updated : order))));
    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-black">Orders</h1>
      <div className="mt-6 grid gap-4">
        {orders.length === 0 && <div className="rounded-lg border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">No orders found.</div>}
        {orders.map((order) => (
          <Link key={order._id} href={`/orders/${order._id}`} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-5 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900 md:grid-cols-4">
            <span className="font-bold">{order.orderNumber}</span>
            <span>{order.status.replaceAll("_", " ")}</span>
            <span>{formatPrice(order.total)}</span>
            <span className="text-slate-500">{new Date(order.createdAt).toLocaleDateString()}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
