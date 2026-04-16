"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CopyPlus, Home, MessageCircle, Search, User } from "lucide-react";
import { motion } from "framer-motion";

export default function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    { name: "Home", href: "/feed", icon: Home },
    { name: "Search", href: "/search", icon: Search },
    { name: "Post", href: "/post", icon: CopyPlus, isFab: true },
    { name: "Chat", href: "/chat", icon: MessageCircle, badge: 3 },
    { name: "Profile", href: "/profile", icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-t border-slate-200/60 pb-safe shadow-[0_-4px_24px_rgba(0,0,0,0.02)] sm:hidden">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const isActive = pathname?.startsWith(item.href);
          const Icon = item.icon;

          if (item.isFab) {
            return (
              <Link key={item.name} href={item.href} className="relative -top-5">
                <button className="w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-[0_4px_20px_rgba(255,140,66,0.4)] active:scale-95 transition-transform hover:scale-105">
                  <Icon size={24} />
                </button>
              </Link>
            );
          }

          return (
            <Link
              key={item.name}
              href={item.href}
              className="flex flex-col items-center justify-center w-16 h-12 relative"
            >
              <div
                className={`relative flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
                  isActive ? "text-primary" : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                }`}
              >
                <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                {item.badge && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white flex items-center justify-center text-[9px] font-bold text-white shadow-sm">
                    {item.badge}
                  </span>
                )}
                {/* Active Indicator */}
                {isActive && (
                  <motion.div
                    layoutId="bottom-nav-active"
                    className="absolute -bottom-2 w-1.5 h-1.5 bg-primary rounded-full"
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  />
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
