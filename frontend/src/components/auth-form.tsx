"use client";

import Link from "next/link";
import Script from "next/script";
import { useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";
import { useAppDispatch } from "@/store/hooks";
import { setCredentials } from "@/store/slices/authSlice";

type GoogleIdentity = {
  accounts?: {
    id?: {
      initialize(config: { client_id: string; callback: (response: { credential: string }) => void }): void;
      renderButton(element: HTMLElement, options: { theme: string; size: string; width: number; shape: string }): void;
    };
  };
};

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const dispatch = useAppDispatch();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [forgot, setForgot] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    try {
      if (forgot) {
        await api("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email: form.email }) });
        toast.success("Reset instructions sent if the email exists");
        return;
      }
      const data = await api<{ token: string; user: User }>(`/auth/${mode}`, { method: "POST", body: JSON.stringify(form) });
      dispatch(setCredentials(data));
      toast.success(mode === "login" ? "Welcome back" : "Account created");
      window.location.href = "/";
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Authentication failed");
    }
  }

  async function googleLogin(credential: string) {
    try {
      const data = await api<{ token: string; user: User }>("/auth/google", { method: "POST", body: JSON.stringify({ credential }) });
      dispatch(setCredentials(data));
      toast.success("Signed in with Google");
      window.location.href = "/";
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Google login failed");
    }
  }

  function initGoogle() {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    const google = (window as Window & { google?: GoogleIdentity }).google;
    if (!clientId || !google?.accounts?.id) return;
    google.accounts.id.initialize({
      client_id: clientId,
      callback: (response: { credential: string }) => googleLogin(response.credential)
    });
    const button = document.getElementById("google-login-button");
    if (!button) return;
    google.accounts.id.renderButton(button, {
      theme: "outline",
      size: "large",
      width: 380,
      shape: "rectangular"
    });
  }

  return (
    <div className="container-page grid min-h-[calc(100vh-10rem)] place-items-center py-12">
      <Script src="https://accounts.google.com/gsi/client" strategy="lazyOnload" onLoad={initGoogle} />
      <form onSubmit={submit} className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-3xl font-black">{forgot ? "Reset password" : mode === "login" ? "Login" : "Create account"}</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">Access orders, wishlist, coupons and faster checkout.</p>
        <div className="mt-6 grid gap-3">
          {mode === "signup" && !forgot && <input className="h-12 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />}
          <input className="h-12 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          {!forgot && <input className="h-12 rounded-md border border-slate-200 bg-transparent px-3 dark:border-slate-700" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />}
        </div>
        <button className="mt-5 h-12 w-full rounded-md bg-brand-blue font-black text-white">{forgot ? "Send reset link" : mode === "login" ? "Login" : "Sign up"}</button>
        {!forgot && (
          <>
            <div className="my-5 flex items-center gap-3 text-xs font-bold uppercase tracking-wide text-slate-400">
              <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              or
              <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            </div>
            <div id="google-login-button" className="grid min-h-11 place-items-center rounded-md border border-slate-200 dark:border-slate-700">
              <span className="text-sm text-slate-500">Google login loads when client ID is configured</span>
            </div>
          </>
        )}
        {mode === "login" && <button type="button" onClick={() => setForgot(!forgot)} className="mt-4 text-sm font-bold text-brand-blue">{forgot ? "Back to login" : "Forgot password?"}</button>}
        <p className="mt-5 text-sm text-slate-600 dark:text-slate-400">
          {mode === "login" ? "New here? " : "Already have an account? "}
          <Link href={mode === "login" ? "/signup" : "/login"} className="font-bold text-brand-blue">{mode === "login" ? "Create account" : "Login"}</Link>
        </p>
      </form>
    </div>
  );
}
