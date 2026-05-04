import { useMemo, useState } from "react";
import { Header } from "@/components/sastocart/Header";
import { UserSidebar } from "@/components/sastocart/UserSidebar";
import { FilterChips } from "@/components/sastocart/FilterChips";
import { ProductCard } from "@/components/sastocart/ProductCard";
import { EmptyState } from "@/components/sastocart/EmptyState";
import { categories, products } from "@/data/products";

const Index = () => {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat = activeCategory === "All" || p.category === activeCategory;
      const matchesSearch = !q || p.name.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [search, activeCategory]);

  const showEmpty = search.trim().length > 0 && filtered.length === 0;

  return (
    <div className="min-h-screen bg-background">
      <Header
        search={search}
        onSearchChange={setSearch}
        onMenuClick={() => setSidebarOpen(true)}
      />
      <UserSidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />

      <main className="container py-6">
        <h1 className="sr-only">Sastocart — shop everyday essentials</h1>

        <FilterChips
          categories={categories}
          active={activeCategory}
          onChange={setActiveCategory}
        />

        {showEmpty ? (
          <EmptyState />
        ) : (
          <section className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </section>
        )}
      </main>
    </div>
  );
};

export default Index;
