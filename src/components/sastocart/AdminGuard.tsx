import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";
import { toast } from "sonner";

interface AdminGuardProps {
  children: React.ReactNode;
}

export const AdminGuard = ({ children }: AdminGuardProps) => {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const adminEmail = import.meta.env.VITE_ADMIN_EMAIL;

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (user === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent shadow-lg" />
      </div>
    );
  }

  if (user === null) {
    return <Navigate to="/" replace />;
  }

  // Strict check: only allow if user is the admin
  if (user.email !== adminEmail) {
    console.warn("Unauthorized admin access attempt by:", user.email);
    toast.error("Unauthorized Access", {
      description: "You do not have permission to access the Admin Dashboard."
    });
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};
