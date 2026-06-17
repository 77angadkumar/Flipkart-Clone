"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { api } from "@/lib/api";
import type { NotificationItem } from "@/lib/types";
import { useAppSelector } from "@/store/hooks";

export function NotificationBell() {
  const user = useAppSelector((state) => state.auth.user);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    api<{ notifications: NotificationItem[]; unreadCount: number }>("/notifications")
      .then((data) => {
        setItems(data.notifications);
        setUnreadCount(data.unreadCount);
      })
      .catch(() => undefined);
  }, [user]);

  async function markAllRead() {
    await api("/notifications/read-all", { method: "PATCH" });
    setUnreadCount(0);
    setItems((current) => current.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })));
  }

  if (!user) return null;

  return (
    <div className="relative">
      <button className="relative rounded-md p-2 hover:bg-slate-100 dark:hover:bg-slate-900" onClick={() => setOpen(!open)} aria-label="Notifications">
        <Bell size={20} />
        {unreadCount > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-brand-coral px-1.5 text-[10px] font-bold text-white">{unreadCount}</span>}
      </button>
      {open && (
        <div className="surface absolute right-0 top-12 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-md">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <span className="font-black">Notifications</span>
            <button className="text-xs font-bold text-brand-blue" onClick={markAllRead}>Mark read</button>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 && <p className="px-4 py-8 text-center text-sm text-slate-500">No notifications yet</p>}
            {items.map((item) => (
              <Link key={item._id} href={item.href || "#"} className="block border-b border-slate-100 px-4 py-3 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900">
                <div className="flex gap-2">
                  {!item.readAt && <span className="mt-1 h-2 w-2 rounded-full bg-brand-blue" />}
                  <div>
                    <p className="text-sm font-bold">{item.title}</p>
                    <p className="mt-1 text-xs text-slate-500">{item.message}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
