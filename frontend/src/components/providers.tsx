"use client";

import { ThemeProvider } from "next-themes";
import { Provider } from "react-redux";
import { Toaster } from "react-hot-toast";
import { store } from "@/store";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        {children}
        <Toaster position="top-right" toastOptions={{ duration: 2600 }} />
      </ThemeProvider>
    </Provider>
  );
}
