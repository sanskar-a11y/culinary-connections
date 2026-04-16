import CanvasHero from "@/components/CanvasHero"
import Navbar from "@/components/Navbar"
import { MessageSquare, Image as ImageIcon, Sparkles } from "lucide-react"

export default function HomePage() {
  return (
    <main className="bg-secondary min-h-screen font-sans">
      <Navbar />
      
      {/* Scroll-driven Canvas Hero */}
      <CanvasHero />
      
      {/* Fast, minimal content sections */}
      <section className="py-24 px-6 max-w-7xl mx-auto bg-secondary text-slate-900">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black mb-4">Everything you need to share your passion.</h2>
          <p className="text-lg text-slate-600">Built for foodies. Engineered for speed.</p>
        </div>
        
        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 transition-transform hover:-translate-y-1">
             <div className="w-14 h-14 bg-orange-100 text-primary rounded-2xl flex items-center justify-center mb-6">
                <ImageIcon size={28} />
             </div>
             <h3 className="text-xl font-bold mb-3">Share Recipes</h3>
             <p className="text-slate-600">Post stunning photos of your dishes with step-by-step instructions.</p>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 transition-transform hover:-translate-y-1">
             <div className="w-14 h-14 bg-green-100 text-accent rounded-2xl flex items-center justify-center mb-6">
                <MessageSquare size={28} />
             </div>
             <h3 className="text-xl font-bold mb-3">Chat with Cooks</h3>
             <p className="text-slate-600">Send direct messages, share private recipes, and start a dialogue.</p>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 transition-transform hover:-translate-y-1">
             <div className="w-14 h-14 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mb-6">
                <Sparkles size={28} />
             </div>
             <h3 className="text-xl font-bold mb-3">Build Identity</h3>
             <p className="text-slate-600">Create a gorgeous profile showcasing your best culinary creations.</p>
          </div>
        </div>
      </section>
      
      {/* Mock Previews */}
      <section className="py-24 bg-white px-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-6 text-slate-900">Experience the Feed</h2>
            <p className="text-slate-600 text-lg mb-8">A distraction-free timeline designed exclusively for high-quality food content.</p>
            <div className="space-y-4">
              <div className="h-2 w-24 bg-orange-200 rounded-full"></div>
              <div className="h-2 w-32 bg-slate-200 rounded-full"></div>
            </div>
          </div>
          
          <div className="relative">
            {/* Mock Feed Card */}
            <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-slate-100">
               <div className="w-full h-64 bg-slate-100 flex items-center justify-center text-slate-300 border-b border-slate-100">
                 [Recipe Image Preview]
               </div>
               <div className="p-6">
                 <div className="h-4 w-1/2 bg-slate-200 rounded-full mb-3"></div>
                 <div className="h-3 w-full bg-slate-100 rounded-full mb-2"></div>
                 <div className="h-3 w-4/5 bg-slate-100 rounded-full"></div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-32 bg-slate-900 text-center px-6">
         <h2 className="text-4xl md:text-5xl font-black text-white mb-6">Join the Cook Community</h2>
         <p className="text-slate-400 mb-10 text-lg">Thousands of recipes wait for you.</p>
         <a href="/login" className="inline-block px-10 py-5 bg-primary text-white font-bold text-lg rounded-full hover:bg-primary-hover transition-colors">
            Get Started
         </a>
      </section>
      
    </main>
  )
}
