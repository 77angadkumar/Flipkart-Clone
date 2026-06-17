import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PwaRegister } from "@/components/pwa-register";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Bazaarly", template: "%s | Bazaarly" },
  description: "A premium marketplace for electronics, fashion, home, and everyday essentials.",
  manifest: "/manifest.json",
  openGraph: {
    title: "Bazaarly",
    description: "Premium ecommerce marketplace.",
    type: "website"
  }
};

export const viewport: Viewport = {
  themeColor: "#2463eb"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <PwaRegister />
        </Providers>
      </body>
    </html>
  );
}
