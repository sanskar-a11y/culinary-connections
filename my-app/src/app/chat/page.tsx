"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Edit, Search } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { insforge } from "@/lib/insforge";
import { useAuth } from "@/components/AuthProvider";

export default function ChatInbox() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Basic implementation: list all profiles to start conversations with
    // A robust app would query `conversation_participants`
    async function loadContacts() {
      setIsLoading(true);
      const { data } = await insforge.database.from("profiles").select("*");
      if (data && user) {
        // Filter out ourselves
        setConversations(data.filter(p => p.id !== user.id).map(p => ({
          id: p.id, // Using profile id right now for direct messaging logic
          name: p.name,
          handle: p.handle,
          avatar: p.avatar,
          color: p.color,
          lastMessage: "Tap to start conversation",
          time: "",
          unread: 0,
          online: Math.random() > 0.5
        })));
      }
      setIsLoading(false);
    }
    loadContacts();
  }, [user]);
  return (
    <div className="min-h-screen bg-secondary font-sans pb-24">
      {/* -- Header ----------------------------------- */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 pb-2 pt-3 px-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Link href="/feed" className="w-10 h-10 flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors">
              <ArrowLeft size={20} />
            </Link>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Messages</h1>
          </div>
          <button className="w-10 h-10 flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors">
            <Edit size={20} />
          </button>
        </div>

        {/* Fake Search Bar */}
        <div className="max-w-2xl mx-auto relative flex items-center group">
          <Search size={18} className="absolute left-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search conversations..."
            className="w-full pl-10 pr-4 py-2 bg-slate-100/80 border-transparent rounded-xl text-[15px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
          />
        </div>
      </header>

      {/* -- Inbox List ------------------------------ */}
      <main className="max-w-2xl mx-auto mt-2 px-2 sm:px-0">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-3 bg-white sm:rounded-xl sm:mx-2 sm:mb-2 border-b sm:border border-slate-100 mb-2 shadow-sm animate-pulse">
              <div className="w-14 h-14 bg-slate-200 rounded-full shrink-0"></div>
              <div className="flex-1">
                <div className="h-4 bg-slate-200 rounded w-1/3 mb-2"></div>
                <div className="h-3 bg-slate-200 rounded w-2/3"></div>
              </div>
            </div>
          ))
        ) : conversations.length === 0 ? (
          <div className="py-20 text-center px-4 bg-white border border-slate-100 rounded-2xl shadow-sm mt-4 mx-2">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 mb-4 text-slate-300">
              <Edit size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No conversations</h3>
            <p className="text-slate-500 mb-6 max-w-sm mx-auto">
              Start chatting with other foodies! Search for chefs to share your culinary journey.
            </p>
          </div>
        ) : (
          conversations.map((chat) => (
          <Link key={chat.id} href={`/chat/${chat.id}`}>
            <div className="flex items-center gap-4 px-4 py-3 bg-white sm:rounded-xl sm:mx-2 sm:mb-2 border-b sm:border border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer active:bg-slate-100 group">
              
              {/* Avatar + Online Indicator */}
              <div className="relative">
                <div className={`w-14 h-14 shrink-0 ${chat.color} rounded-full flex items-center justify-center text-white font-bold text-[19px] shadow-sm transform group-hover:scale-105 transition-transform`}>
                  {chat.avatar}
                </div>
                {chat.online && (
                  <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white" />
                )}
              </div>

              {/* Text Content */}
              <div className="flex-1 min-w-0 py-1">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-bold text-slate-900 truncate pr-2">{chat.name}</span>
                  <span className={`text-[13px] whitespace-nowrap ${chat.unread > 0 ? "text-primary font-semibold" : "text-slate-400"}`}>
                    {chat.time}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <p className={`text-[15px] truncate pr-4 ${chat.unread > 0 ? "text-slate-800 font-medium" : "text-slate-500"}`}>
                    {chat.lastMessage}
                  </p>
                  {chat.unread > 0 && (
                    <span className="w-5 h-5 flex items-center justify-center bg-primary text-white text-[11px] font-bold rounded-full">
                      {chat.unread}
                    </span>
                  )}
                </div>
              </div>

            </div>
          </Link>
        )))}
      </main>

      <BottomNav />
    </div>
  );
}
