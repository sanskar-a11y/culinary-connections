"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChefHat } from "lucide-react";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
      scrolled ? "bg-slate-900/80 backdrop-blur-xl border-b border-white/10 py-4" : "bg-transparent py-6"
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-primary p-2 rounded-xl text-white group-hover:bg-primary-hover transition-colors">
            <ChefHat size={24} />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">Culinary Connections</span>
        </Link>
        
        {/* CTA */}
        <Link href="/login" className="px-6 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-full font-medium transition-all">
          Login
        </Link>
      </div>
    </nav>
  );
}
