"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search as SearchIcon, X, Filter } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import BottomNav from "@/components/BottomNav";

// Re-using mock posts to demonstrate searching
const MOCK_POSTS = [
  { id: 1, author: "Chef Maria", handle: "@mariakitchen", avatar: "M", time: "2h", text: "Just perfected my sourdough recipe after 6 months of trial & error! The secret? Cold fermentation for 72 hours. 🍞✨", color: "bg-orange-500" },
  { id: 2, author: "Tony Ramen", handle: "@tonyramen", avatar: "T", time: "4h", text: "48-hour tonkotsu broth. Creamy, rich, umami bomb. If you're not making your own broth, you're missing out.", color: "bg-emerald-500" },
  { id: 3, author: "Bake House", handle: "@bakehouse", avatar: "B", time: "6h", text: "Croissant lamination day. 27 layers of butter & dough folded to perfection. No shortcuts in pastry! 🥐", color: "bg-amber-500" },
  { id: 4, author: "Spice Trail", handle: "@spicetrail", avatar: "S", time: "8h", text: "Made a Szechuan mapo tofu that would make a Chengdu local cry. The secret is doubanjiang aged 3+ years.", color: "bg-red-500" },
];

const TRENDING_TAGS = ["#sourdough", "#ramen", "#croissant", "#vegan", "#mealprep"];

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  // Filter posts based on query or tag
  const filteredPosts = MOCK_POSTS.filter((post) => {
    const searchText = query.toLowerCase();
    const tagMatch = activeTag ? post.text.toLowerCase().includes(activeTag.replace("#", "")) : true;
    const queryMatch =
      post.text.toLowerCase().includes(searchText) ||
      post.author.toLowerCase().includes(searchText) ||
      post.handle.toLowerCase().includes(searchText);

    return tagMatch && queryMatch;
  });

  const handleClear = () => {
    setQuery("");
    setActiveTag(null);
  };

  const handleTagClick = (tag: string) => {
    if (activeTag === tag) {
      setActiveTag(null);
    } else {
      setActiveTag(tag);
      setQuery(""); // Clear text search when selecting a tag to prioritize tag
    }
  };

  return (
    <div className="min-h-screen bg-secondary font-sans pb-24">
      {/* -- Search Header -------------------------------- */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 transition-all">
        <div className="max-w-2xl mx-auto px-4 py-3 pb-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <Link
                href="/feed"
                className="w-10 h-10 flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
              >
                <ArrowLeft size={20} />
              </Link>

              <div className="flex-1 relative flex items-center group">
                <SearchIcon
                  size={18}
                  className="absolute left-3.5 text-slate-400 group-focus-within:text-primary transition-colors"
                />
                <input
                  type="text"
                  autoFocus
                  placeholder="Search recipes, chefs, or ingredients..."
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (activeTag) setActiveTag(null);
                  }}
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-100/80 border-transparent rounded-2xl text-[15px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                />
                <AnimatePresence>
                  {(query.length > 0 || activeTag) && (
                    <motion.button
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      onClick={handleClear}
                      className="absolute right-3 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 transition-colors"
                    >
                      <X size={16} />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>

              <button className="w-10 h-10 flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors shrink-0">
                <Filter size={20} />
              </button>
            </div>

            {/* Trending Tags (Horizontal scroll) */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 pl-[3.25rem]">
              {TRENDING_TAGS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => handleTagClick(tag)}
                  className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-sm font-medium transition-all ${
                    activeTag === tag
                      ? "bg-primary text-white shadow-sm ring-2 ring-primary/20"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* -- Search Results ------------------------------- */}
      <main className="max-w-2xl mx-auto pt-4 px-4 sm:px-0">
        <AnimatePresence mode="popLayout">
          {filteredPosts.length > 0 ? (
            filteredPosts.map((post) => (
              <motion.article
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                key={post.id}
                className="bg-white border sm:border-x-0 border-slate-100 sm:rounded-none rounded-2xl px-4 py-5 mb-3 sm:mb-0 hover:bg-slate-50/50 transition-colors shadow-sm sm:shadow-none"
              >
                <div className="flex gap-3">
                  <div className={`w-11 h-11 shrink-0 ${post.color} rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm`}>
                    {post.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-slate-900 text-[15px]">{post.author}</span>
                      <span className="text-slate-400 text-sm hidden sm:inline">{post.handle}</span>
                    </div>
                    <p className="text-[15px] text-slate-800 leading-relaxed whitespace-pre-wrap">{post.text}</p>
                  </div>
                </div>
              </motion.article>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-20 text-center px-4"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
                <SearchIcon size={28} className="text-slate-400" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">No results found</h3>
              <p className="text-slate-500">
                We couldn't find any recipes or chefs matching "{query || activeTag}". Try checking for typos or using different keywords.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <BottomNav />
    </div>
  );
}
