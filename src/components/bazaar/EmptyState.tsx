import { PackageSearch } from "lucide-react";

export const EmptyState = () => {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-[#001F3F]/10">
        <PackageSearch className="h-10 w-10 text-[#001F3F]" />
      </div>
      <h2 className="text-xl font-semibold text-foreground">No products available at the moment.</h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        We couldn't find any products matching your search. Try a different keyword or check back later.
      </p>
    </div>
  );
};
