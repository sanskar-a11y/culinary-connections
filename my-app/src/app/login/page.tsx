import AuthForm from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <main className="min-h-screen relative flex items-center justify-center p-6 bg-slate-900 overflow-hidden font-sans">
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-emerald-500/20 blur-[130px] rounded-full mix-blend-screen animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-orange-500/20 blur-[130px] rounded-full mix-blend-screen animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute top-[30%] right-[20%] w-[40%] h-[40%] bg-amber-500/10 blur-[120px] rounded-full mix-blend-screen animate-pulse" style={{ animationDelay: '4s' }} />
      </div>

      <div className="z-10 w-full max-w-md">
        <AuthForm />
      </div>
    </main>
  );
}
