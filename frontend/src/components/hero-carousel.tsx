"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  {
    title: "Flagship tech, festive prices",
    copy: "Mobiles, laptops and audio deals refreshed daily.",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1800&q=80",
    href: "/products?sort=popular"
  },
  {
    title: "Upgrade your everyday style",
    copy: "Curated fashion, footwear and smart home essentials.",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1800&q=80",
    href: "/products?category=fashion"
  },
  {
    title: "Work setup, delivered fast",
    copy: "Portable laptops, ergonomic accessories and calm desk gear.",
    image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=80",
    href: "/products?search=laptop"
  }
];

export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  const move = (delta: number) => setIndex((current) => (current + delta + slides.length) % slides.length);

  useEffect(() => {
    const timer = setInterval(() => move(1), 5200);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative min-h-[430px] overflow-hidden bg-slate-900">
      <img src={slide.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60 transition duration-700" />
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-950/35 to-transparent" />
      <div className="container-page relative flex min-h-[430px] items-center py-12">
        <div className="max-w-2xl text-white">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-brand-yellow">Bazaarly Big Sale</p>
          <h1 className="mt-4 text-4xl font-black tracking-normal sm:text-6xl">{slide.title}</h1>
          <p className="mt-5 max-w-xl text-lg text-slate-100">{slide.copy}</p>
          <Link href={slide.href} className="mt-7 inline-flex h-12 items-center rounded-md bg-brand-yellow px-6 font-black text-slate-950 hover:bg-yellow-300">Shop deals</Link>
        </div>
      </div>
      <div className="absolute bottom-5 right-5 flex gap-2">
        <button onClick={() => move(-1)} className="grid h-10 w-10 place-items-center rounded-md bg-white/90 text-slate-950"><ChevronLeft /></button>
        <button onClick={() => move(1)} className="grid h-10 w-10 place-items-center rounded-md bg-white/90 text-slate-950"><ChevronRight /></button>
      </div>
    </section>
  );
}
