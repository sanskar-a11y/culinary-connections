"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Image as ImageIcon, MapPin, Smile, Hash, ChefHat } from "lucide-react";
import { insforge } from "@/lib/insforge";
import { useAuth } from "@/components/AuthProvider";

export default function CreatePostPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePost = async () => {
    if (!text.trim() || !user) return;
    setIsSubmitting(true);

    try {
      const { error } = await insforge.database.from("posts").insert([{
        author_id: user.id,
        text: text
      }]);

      if (!error) {
        setText("");
        router.push("/feed");
      } else {
        console.error(error);
        alert(`Failed to create post: ${error.message}`);
      }
    } catch (e: any) {
      console.error(e);
      alert(`Unexpected error: ${e.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* -- Header ----------------------------------- */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-2xl mx-auto flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => router.back()}
              className="w-10 h-10 flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 transition-colors -ml-2"
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Create Recipe Post</h1>
          </div>
          <button 
            onClick={handlePost}
            disabled={!text.trim() || isSubmitting}
            className="px-5 py-1.5 bg-primary text-white font-medium rounded-full hover:bg-primary-hover disabled:opacity-50 disabled:hover:bg-primary transition-colors text-[15px]"
          >
            {isSubmitting ? "Posting..." : "Post"}
          </button>
        </div>
      </header>

      {/* -- Compose Area ----------------------------- */}
      <main className="max-w-2xl mx-auto px-4 pt-4">
        <div className="flex gap-3">
          <div className="w-11 h-11 shrink-0 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-[16px] shadow-sm mt-1">
            U
          </div>
          <div className="flex-1">
            <textarea
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What's cooking? Share your latest recipe, secret ingredient, or culinary disaster..."
              className="w-full min-h-[150px] bg-transparent text-[16px] text-slate-900 placeholder:text-slate-400 border-none focus:ring-0 resize-none outline-none mt-2 leading-relaxed"
            />
            
            {/* Attachment preview stub */}
            <div className="mt-2 mb-4 hidden border border-slate-200 rounded-2xl h-48 bg-slate-50 items-center justify-center text-slate-400">
              <ChefHat size={32} opacity={0.5} />
            </div>
            
            <hr className="border-slate-100 my-4" />
            
            <div className="flex items-center gap-4 text-primary">
              <button title="Photo/Video" className="p-2 -ml-2 rounded-full hover:bg-primary/10 transition-colors">
                <ImageIcon size={20} />
              </button>
              <button title="Location" className="p-2 rounded-full hover:bg-primary/10 transition-colors">
                <MapPin size={20} />
              </button>
              <button title="Feeling/Activity" className="p-2 rounded-full hover:bg-primary/10 transition-colors">
                <Smile size={20} />
              </button>
              <button title="Tags" className="p-2 rounded-full hover:bg-primary/10 transition-colors">
                <Hash size={20} />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
