import { LogOut, User } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

interface UserSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const UserSidebar = ({ open, onOpenChange }: UserSidebarProps) => {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-72">
        <SheetHeader>
          <SheetTitle className="text-left">Account</SheetTitle>
        </SheetHeader>
        <nav className="mt-6 flex flex-col gap-1">
          <button className="flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted">
            <User className="h-4 w-4" />
            My Profile
          </button>
          <button className="flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted">
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </nav>
      </SheetContent>
    </Sheet>
  );
};
