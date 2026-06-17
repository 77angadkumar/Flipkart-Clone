"use client";

import { CheckCircle2 } from "lucide-react";
import type { OrderStatus } from "@/lib/types";

const steps: Array<{ status: OrderStatus; label: string }> = [
  { status: "placed", label: "Placed" },
  { status: "confirmed", label: "Confirmed" },
  { status: "packed", label: "Packed" },
  { status: "shipped", label: "Shipped" },
  { status: "out_for_delivery", label: "Out for delivery" },
  { status: "delivered", label: "Delivered" }
];

export function OrderTimeline({ status, history }: { status: OrderStatus; history: Array<{ status: string; note?: string; at: string }> }) {
  const currentIndex = status === "cancelled" ? -1 : steps.findIndex((step) => step.status === status);
  const eta = new Date(Date.now() + Math.max(1, 6 - currentIndex) * 24 * 60 * 60 * 1000);

  return (
    <div>
      <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-800">
        <div className="mb-3 flex justify-between text-sm font-bold">
          <span>{status === "cancelled" ? "Order cancelled" : "Delivery progress"}</span>
          {status !== "delivered" && status !== "cancelled" && <span>Estimate: {eta.toLocaleDateString()}</span>}
        </div>
        <div className="grid gap-3 sm:grid-cols-6">
          {steps.map((step, index) => {
            const done = index <= currentIndex;
            return (
              <div key={step.status} className="flex items-center gap-2 sm:block">
                <div className={`grid h-8 w-8 place-items-center rounded-full ${done ? "bg-brand-mint text-white" : "bg-white text-slate-400 dark:bg-slate-900"}`}>
                  <CheckCircle2 size={18} />
                </div>
                <p className="mt-1 text-xs font-bold">{step.label}</p>
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-5 space-y-4">
        {history.map((step, index) => (
          <div key={`${step.status}-${index}`} className="border-l-2 border-brand-blue pl-4">
            <div className="font-bold capitalize">{step.status.replaceAll("_", " ")}</div>
            <p className="text-sm text-slate-500">{step.note || "Status updated"} - {new Date(step.at).toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
