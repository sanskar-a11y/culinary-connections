"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { insforge } from "@/lib/insforge";

type AuthContextType = {
  user: any | null;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType>({ user: null, loading: true });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Get current user from InsForge SDK (which handles token storage internally)
    insforge.auth.getCurrentUser().then(({ data: { user } }) => {
      setUser(user ?? null);
      setLoading(false);
    });
  }, []);

  // 3. Route protection logic
  useEffect(() => {
    if (!loading) {
      const publicRoutes = ['/', '/login'];
      const isPublic = publicRoutes.includes(pathname);
      
      if (!user && !isPublic) {
        // Not logged in and trying to access protected route -> go to login
        router.push("/login");
      } else if (user && pathname === '/login') {
        // Logged in and trying to access login -> go to feed
        router.push("/feed");
      }
    }
  }, [user, loading, pathname, router]);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {/* Hide rendering of protected routes until auth checks out to prevent flashing */}
      {!loading ? children : (
        <div className="min-h-screen flex items-center justify-center bg-secondary">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
