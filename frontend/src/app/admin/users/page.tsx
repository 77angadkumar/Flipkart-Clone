"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    api<{ users: User[] }>("/users").then((data) => setUsers(data.users)).catch(() => undefined);
  }, []);

  async function updateRole(id: string, role: "user" | "admin") {
    try {
      const data = await api<{ user: User }>(`/users/${id}/role`, { method: "PATCH", body: JSON.stringify({ role }) });
      setUsers(users.map((user) => ((user._id || user.id) === id ? data.user : user)));
      toast.success("User role updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Role update failed");
    }
  }

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-black">Manage Users</h1>
      <div className="mt-6 grid gap-3">
        {users.map((user) => {
          const id = user._id || user.id || "";
          return (
            <div key={id} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-4">
              <span className="font-bold">{user.name}</span>
              <span>{user.email}</span>
              <span>{user.role}</span>
              <select className="h-10 rounded-md border border-slate-200 bg-transparent px-2 dark:border-slate-700" value={user.role} onChange={(event) => updateRole(id, event.target.value as "user" | "admin")}>
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
            </div>
          );
        })}
      </div>
    </div>
  );
}
