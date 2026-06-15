import { Navigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { toast } from "sonner";

interface AdminGuardProps {
  children: React.ReactNode;
}

export const AdminGuard = ({ children }: AdminGuardProps) => {
  const { isLoaded, user } = useUser();
  const adminEmail = import.meta.env.VITE_ADMIN_EMAIL;

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent shadow-lg" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  // Strict check: only allow if user is the admin
  const userEmail = user.primaryEmailAddress?.emailAddress;

  if (userEmail !== adminEmail) {
    console.warn("Unauthorized admin access attempt by:", userEmail);
    toast.error("Unauthorized Access", {
      description: "You do not have permission to access the Admin Dashboard."
    });
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};
