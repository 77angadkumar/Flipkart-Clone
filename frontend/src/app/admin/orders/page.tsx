"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, formatPrice } from "@/lib/api";

type Order = { _id: string; orderNumber: string; status: string; total: number; user?: { name: string; email: string } };

const statuses = ["placed", "confirmed", "packed", "shipped", "out_for_delivery", "delivered", "cancelled"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    api<{ orders: Order[] }>("/orders").then((data) => setOrders(data.orders)).catch(() => undefined);
  }, []);

  async function updateStatus(orderId: string, status: string) {
    try {
      const data = await api<{ order: Order }>(`/orders/${orderId}/status`, { method: "PATCH", body: JSON.stringify({ status, note: "Updated by admin" }) });
      setOrders(orders.map((order) => (order._id === orderId ? data.order : order)));
      toast.success("Order updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Order update failed");
    }
  }

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-black">Manage Orders</h1>
      <div className="mt-6 grid gap-3">
        {orders.map((order) => (
          <div key={order._id} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-5">
            <span className="font-bold">{order.orderNumber}</span>
            <span>{order.user?.email || "Customer"}</span>
            <span>{formatPrice(order.total)}</span>
            <span>{order.status.replaceAll("_", " ")}</span>
            <select className="h-10 rounded-md border border-slate-200 bg-transparent px-2 dark:border-slate-700" value={order.status} onChange={(event) => updateStatus(order._id, event.target.value)}>
              {statuses.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
