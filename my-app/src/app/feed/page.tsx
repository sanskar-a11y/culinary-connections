"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChefHat, Heart, MessageCircle, Share2, Bookmark, Search, Bell } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { insforge } from "@/lib/insforge";
import { useAuth } from "@/components/AuthProvider";

/* -- Feed Page --------------------------------------------------- */
export default function FeedPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());
  const [commentInput, setCommentInput] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(true);

  const fetchPosts = async () => {
    setIsLoading(true);
    const { data } = await insforge.database
      .from("posts")
      .select("*, profiles(*)")
      .order("created_at", { ascending: false });
    
    // Map data to expected format if it exists, otherwise keep empty array
    if (data) {
      setPosts(data.map((p: any) => ({
        id: p.id,
        author: p.profiles?.name || "Unknown",
        handle: p.profiles?.handle || "@unknown",
        avatar: p.profiles?.avatar || "U",
        time: new Date(p.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: p.text,
        likes: p.likes || 0,
        comments: p.comments || 0, // Ideally we'd join a count query, but keeping simplest structure
        shares: p.shares || 0,
        color: p.profiles?.color || "bg-slate-500"
      })));
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchPosts();

    // Subscribe to all post inserts via InsForge Realtime
    insforge.realtime.subscribe('public:posts')
      .then(() => {
        insforge.realtime.on('postgres_changes', (payload) => {
          fetchPosts(); // Safest way to get relations (profiles) quickly
        });
      })
      .catch(console.error);

    return () => {
      insforge.realtime.unsubscribe('public:posts');
    };
  }, []);

  // Update localStorage when posts change natively here (like adding comments)
  // But we want to preserve the basic structure.

  const handleShare = async (post: any) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Post by ${post.author}`,
          text: post.text,
          url: window.location.href,
        });
      } catch (err) {
        console.log("Error sharing", err);
      }
    } else {
      navigator.clipboard.writeText(`${post.author} says: ${post.text}`);
      alert("Post copied to clipboard!");
    }
  };

  const toggleComments = (id: string) => {
    setExpandedComments((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const submitComment = async (id: string) => {
    if (!commentInput[id] || commentInput[id].trim() === "") return;
    
    // Insert into Real DB
    if (user) {
      await insforge.database.from("comments").insert([{
        post_id: id,
        author_id: user.id,
        content: commentInput[id]
      }]);
    }

    setCommentInput(prev => ({ ...prev, [id]: "" }));
  };

  const toggleLike = (id: string) => {
    setLiked((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleSave = (id: string) => {
    setSaved((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-secondary font-sans">
      {/* -- Top bar ----------------------------------- */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/60">
        <div className="max-w-2xl mx-auto flex items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-primary p-1.5 rounded-lg text-white">
              <ChefHat size={20} />
            </div>
            <span className="text-lg font-bold text-slate-900 tracking-tight">Feed</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link href="/search" className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-full transition-colors">
              <Search size={20} />
            </Link>
            <Link href="/chat" className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-full transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-primary rounded-full ring-2 ring-white" />
            </Link>
          </div>
        </div>
      </header>

      {/* -- Post list --------------------------------- */}
      <main className="max-w-2xl mx-auto pb-24">
        {isLoading ? (
          <div className="flex flex-col gap-4 mt-4 px-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse bg-white border border-slate-100 rounded-2xl p-4">
                <div className="flex gap-3">
                  <div className="w-11 h-11 bg-slate-200 rounded-full shrink-0"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-slate-200 rounded w-1/4 mb-2"></div>
                    <div className="h-3 bg-slate-200 rounded w-1/3 mb-4"></div>
                    <div className="h-3 bg-slate-200 rounded w-full mb-2"></div>
                    <div className="h-3 bg-slate-200 rounded w-5/6"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="py-20 text-center px-4 bg-white border-b border-slate-100">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 mb-4 text-slate-300">
              <ChefHat size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No posts yet</h3>
            <p className="text-slate-500 mb-6 max-w-sm mx-auto">
              Follow other chefs or create your first post to see recipes and stories in your feed.
            </p>
            <Link 
              href="/post" 
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-white font-medium rounded-full hover:bg-primary-hover transition-colors shadow-md shadow-primary/20"
            >
              Create Post
            </Link>
          </div>
        ) : (
          posts.map((post) => (
            <article
              key={post.id}
              className="bg-white border-b border-slate-100 px-4 py-5 hover:bg-slate-50/50 transition-colors"
          >
            <div className="flex gap-3">
              {/* Avatar */}
              <div
                className={`w-11 h-11 shrink-0 ${post.color} rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm`}
              >
                {post.avatar}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-slate-900 text-[15px]">{post.author}</span>
                  <span className="text-slate-400 text-sm">{post.handle}</span>
                  <span className="text-slate-300">·</span>
                  <span className="text-slate-400 text-sm">{post.time}</span>
                </div>

                <p className="text-[15px] text-slate-800 leading-relaxed mb-3 whitespace-pre-wrap">
                  {post.text}
                </p>

                {/* Actions */}
                <div className="flex items-center gap-6 -ml-2">
                  <button
                    onClick={() => toggleLike(post.id)}
                    className={`flex items-center gap-1.5 p-2 rounded-full text-sm transition-all ${
                      liked.has(post.id)
                        ? "text-red-500 hover:text-red-600"
                        : "text-slate-400 hover:text-red-500 hover:bg-red-50"
                    }`}
                  >
                    <Heart size={18} fill={liked.has(post.id) ? "currentColor" : "none"} />
                    <span>{post.likes + (liked.has(post.id) ? 1 : 0)}</span>
                  </button>

                  <button 
                    onClick={() => toggleComments(post.id)}
                    className="flex items-center gap-1.5 p-2 rounded-full text-slate-400 hover:text-blue-500 hover:bg-blue-50 text-sm transition-colors"
                  >
                    <MessageCircle size={18} fill={expandedComments.has(post.id) ? "currentColor" : "none"} className={expandedComments.has(post.id) ? "text-blue-500" : ""} />
                    <span className={expandedComments.has(post.id) ? "text-blue-500 font-medium" : ""}>{post.comments}</span>
                  </button>

                  <button 
                    onClick={() => handleShare(post)}
                    className="flex items-center gap-1.5 p-2 rounded-full text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 text-sm transition-colors"
                  >
                    <Share2 size={18} />
                    <span>{post.shares}</span>
                  </button>

                  <button
                    onClick={() => toggleSave(post.id)}
                    className={`p-2 rounded-full text-sm transition-all ml-auto ${
                      saved.has(post.id)
                        ? "text-amber-500 hover:text-amber-600"
                        : "text-slate-400 hover:text-amber-500 hover:bg-amber-50"
                    }`}
                  >
                    <Bookmark size={18} fill={saved.has(post.id) ? "currentColor" : "none"} />
                  </button>
                </div>

                {/* Comments Section expanded */}
                {expandedComments.has(post.id) && (
                  <div className="mt-4 pt-4 border-t border-slate-100/80 pl-2">
                    {/* Mock Comments rendering */}
                    {post.comments > 0 && Math.random() > 0.5 && (
                      <div className="flex gap-2 mb-3">
                         <div className="w-8 h-8 shrink-0 bg-slate-200 rounded-full flex items-center justify-center text-slate-500 font-bold text-xs">U</div>
                         <div className="bg-slate-100 rounded-2xl rounded-tl-none px-3 py-2 text-[14px] text-slate-800">
                           <span className="font-bold mr-2 text-[13px]">User123</span>
                           Looks extremely delicious! 😋
                         </div>
                      </div>
                    )}
                    
                    {/* Comment Input */}
                    <div className="flex items-center gap-2 mt-3">
                      <div className="w-8 h-8 shrink-0 bg-slate-800 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-sm">
                        ME
                      </div>
                      <div className="flex-1 relative flex items-center">
                        <input 
                          type="text" 
                          placeholder="Add a comment..."
                          value={commentInput[post.id] || ""}
                          onChange={(e) => setCommentInput(prev => ({ ...prev, [post.id]: e.target.value }))}
                          onKeyDown={(e) => e.key === 'Enter' && submitComment(post.id)}
                          className="w-full bg-slate-100 text-[14px] py-2 pl-4 pr-10 rounded-full focus:bg-white focus:ring-1 focus:ring-slate-300 outline-none transition-all"
                        />
                        <button 
                          onClick={() => submitComment(post.id)}
                          className="absolute right-2 p-1 text-primary hover:text-primary-hover font-medium text-sm transition-colors disabled:opacity-50"
                          disabled={!commentInput[post.id]}
                        >
                          Post
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </article>
        )))}
      </main>

      {/* -- FAB ---------------------------------------- */}
      <div className="hidden sm:block">
        <button className="fixed bottom-6 right-6 w-14 h-14 bg-primary hover:bg-primary-hover text-white rounded-full shadow-[0_4px_20px_rgba(255,140,66,0.4)] flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-50">
          <MessageCircle size={26} />
        </button>
      </div>
      
      <BottomNav />
    </div>
  );
}
