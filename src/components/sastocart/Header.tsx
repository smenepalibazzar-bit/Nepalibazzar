import { Menu, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface HeaderProps {
  search: string;
  onSearchChange: (v: string) => void;
  onMenuClick: () => void;
}

export const Header = ({ search, onSearchChange, onMenuClick }: HeaderProps) => {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
      <div className="container flex h-16 items-center gap-4">
        <a href="/" className="shrink-0 text-xl font-extrabold tracking-tight">
          <span className="text-primary">Sasto</span>
          <span className="text-foreground">cart</span>
        </a>

        <div className="relative mx-auto flex w-full max-w-xl items-center">
          <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
            className="h-11 rounded-full border-border bg-muted/40 pl-10 pr-4 focus-visible:bg-background"
          />
        </div>

        <button
          onClick={onMenuClick}
          aria-label="Open menu"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
};
