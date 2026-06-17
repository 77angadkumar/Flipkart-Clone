"use client";

import { use, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { api, formatPrice } from "@/lib/api";

type Order = {
  _id: string;
  orderNumber: string;
  status: string;
  total: number;
  statusHistory: Array<{ status: string; note?: string; at: string }>;
};

export default function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    api<{ order: Order }>(`/orders/${id}`).then((data) => setOrder(data.order)).catch(() => undefined);
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000");
    socket.emit("join:order", id);
    socket.on("order:update", setOrder);
    return () => {
      socket.disconnect();
    };
  }, [id]);

  if (!order) return <div className="container-page py-8">Loading order...</div>;

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-black">Order {order.orderNumber}</h1>
      <p className="mt-2 text-xl font-bold">{formatPrice(order.total)}</p>
      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-xl font-black">Tracking</h2>
        <div className="mt-5 space-y-4">
          {order.statusHistory.map((step, index) => (
            <div key={`${step.status}-${index}`} className="border-l-2 border-brand-blue pl-4">
              <div className="font-bold">{step.status.replaceAll("_", " ")}</div>
              <p className="text-sm text-slate-500">{step.note || "Status updated"} · {new Date(step.at).toLocaleString()}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
