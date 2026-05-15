import { LogOut, User as UserIcon, LayoutDashboard, ShoppingBag } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { supabase } from "@/utils/supabase/client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { User } from "@supabase/supabase-js";
import { Link } from "react-router-dom";

interface UserSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const UserSidebar = ({ open, onOpenChange }: UserSidebarProps) => {
  const [user, setUser] = useState<User | null>(null);
  const adminEmail = import.meta.env.VITE_ADMIN_EMAIL;
  const isAdmin = user?.email === adminEmail;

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

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast.success("Logged out successfully");
      onOpenChange(false);
    } catch (error) {
      const err = error as Error;
      toast.error(err.message);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-72">
        <SheetHeader>
          <SheetTitle className="text-left">Account</SheetTitle>
        </SheetHeader>
        
        {user && (
          <div className="mt-4 flex items-center gap-3 px-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
              <UserIcon className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-foreground truncate w-44">
                {user.email}
              </span>
              <span className="text-xs text-muted-foreground">
                {user.user_metadata?.mobile_number || "No mobile number"}
              </span>
            </div>
          </div>
        )}

        <nav className="mt-6 flex flex-col gap-1">

          <Link 
            to="/my-profile"
            onClick={() => onOpenChange(false)}
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <UserIcon className="h-4 w-4" />
            My Profile
          </Link>

          <Link 
            to="/my-orders"
            onClick={() => onOpenChange(false)}
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <ShoppingBag className="h-4 w-4" />
            My Orders
          </Link>

          {isAdmin && (
            <Link 
              to="/admin"
              onClick={() => onOpenChange(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <LayoutDashboard className="h-4 w-4" />
              Admin Dashboard
            </Link>
          )}

          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </nav>
      </SheetContent>
    </Sheet>
  );
};
