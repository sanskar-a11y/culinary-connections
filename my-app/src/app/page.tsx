import AuthForm from "@/components/AuthForm";

export default function Home() {
  return (
    <main className="min-h-screen relative flex items-center justify-center p-6 bg-slate-900 overflow-hidden font-sans">
      {/* Dynamic Background Effects */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-emerald-500/20 blur-[130px] rounded-full mix-blend-screen animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-orange-500/20 blur-[130px] rounded-full mix-blend-screen animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute top-[30%] right-[20%] w-[40%] h-[40%] bg-amber-500/10 blur-[120px] rounded-full mix-blend-screen animate-pulse" style={{ animationDelay: '4s' }} />
      </div>

      {/* Decorative Grid */}
      <div className="absolute inset-0 z-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 mix-blend-overlay"></div>
      
      <div className="z-10 w-full max-w-7xl grid lg:grid-cols-2 gap-16 lg:gap-8 items-center mt-12 lg:mt-0">
        {/* Left column content */}
        <div className="text-white space-y-8 px-4 lg:pr-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
            <span className="text-sm font-medium text-slate-200">Now with Real-time Chat</span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1]">
            Culinary<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-400 to-emerald-400">
              Connections
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-lg leading-relaxed font-medium">
            Join the premium social platform dedicated to cooks. Share high-quality recipes, chat privately with food enthusiasts, and explore a world of flavors.
          </p>
          
          <div className="flex flex-wrap gap-4 pt-4">
             {/* Stats / Trust markers */}
             <div className="bg-white/5 backdrop-blur-md rounded-2xl p-5 border border-white/10 hover:bg-white/10 transition-colors">
               <div className="text-3xl font-black text-orange-400 mb-1">10k+</div>
               <div className="text-sm font-medium text-slate-400 uppercase tracking-widest">Recipes</div>
             </div>
             <div className="bg-white/5 backdrop-blur-md rounded-2xl p-5 border border-white/10 hover:bg-white/10 transition-colors">
               <div className="text-3xl font-black text-emerald-400 mb-1">50k+</div>
               <div className="text-sm font-medium text-slate-400 uppercase tracking-widest">Foodies</div>
             </div>
             <div className="bg-white/5 backdrop-blur-md rounded-2xl p-5 border border-white/10 hover:bg-white/10 transition-colors">
               <div className="text-3xl font-black text-amber-400 mb-1">Live</div>
               <div className="text-sm font-medium text-slate-400 uppercase tracking-widest">Messages</div>
             </div>
          </div>
        </div>

        {/* Right column - Auth Form */}
        <div className="flex justify-center lg:justify-end w-full px-4">
          <AuthForm />
        </div>
      </div>
    </main>
  );
}
