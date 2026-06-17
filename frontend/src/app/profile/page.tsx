"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import type { Address } from "@/lib/types";
import { useAppSelector } from "@/store/hooks";

export default function ProfilePage() {
  const user = useAppSelector((state) => state.auth.user);
  const [address, setAddress] = useState<Omit<Address, "line2" | "country" | "isDefault">>({ label: "Home", fullName: "", phone: "", line1: "", city: "", state: "", postalCode: "" });
  const addressFields = Object.keys(address) as Array<keyof typeof address>;

  async function saveAddress() {
    try {
      await api("/users/me/addresses", { method: "POST", body: JSON.stringify(address) });
      toast.success("Address saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save address");
    }
  }

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-black">Profile</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xl font-black">Account</h2>
          <p className="mt-4 font-bold">{user?.name || "Guest"}</p>
          <p className="text-slate-600 dark:text-slate-400">{user?.email || "Login to sync your account"}</p>
        </section>
        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xl font-black">Address Management</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {addressFields.map((key) => (
              <input key={key} className="h-11 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" placeholder={key} value={address[key]} onChange={(e) => setAddress({ ...address, [key]: e.target.value })} />
            ))}
          </div>
          <button onClick={saveAddress} className="mt-4 h-11 rounded-md bg-brand-blue px-5 font-bold text-white">Save address</button>
        </section>
      </div>
    </div>
  );
}
