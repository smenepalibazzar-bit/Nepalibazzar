import { AddProductForm } from "@/components/sastocart/AddProductForm";
import { InventoryTable } from "@/components/sastocart/InventoryTable";
import { OrdersTable } from "@/components/sastocart/OrdersTable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ManageBlogs } from "@/components/sastocart/ManageBlogs";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { query } from "@/lib/db";
import { cn } from "@/lib/utils";
import { Package, ShoppingCart, Store, BookOpen } from "lucide-react";

const Admin = () => {
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    // 1. Initial fetch of pending count
    const fetchCount = async () => {
      try {
        const result = await query("SELECT COUNT(*) as count FROM orders WHERE status = 'pending'");
        setPendingCount(parseInt(result.rows[0].count) || 0);
      } catch (error) {
        console.error("Error fetching pending order count:", error);
      }
    };

    fetchCount();

    // 2. Poll for updates every 10 seconds since Neon lacks client realtime out-of-the-box
    const intervalId = setInterval(() => {
      fetchCount();
    }, 10000);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <>
      <main className="container py-10">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-brand-black">Admin Dashboard</h1>
              <p className="text-muted-foreground mt-2">Manage your store's inventory and view customer orders.</p>
            </div>
            <Link to="/">
              <Button variant="outline" className="gap-2 border-primary text-primary hover:bg-primary hover:text-white">
                <Store className="h-4 w-4" />
                View Storefront
              </Button>
            </Link>
          </div>

          <Tabs defaultValue="products" className="w-full">
            <TabsList className="bg-muted p-1 rounded-lg w-fit">
              <TabsTrigger value="orders" className="relative flex items-center gap-2 px-6 py-2 rounded-md transition-all data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
                <ShoppingCart className="h-4 w-4" />
                Orders
                {pendingCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center animate-pulse border-2 border-white shadow-sm">
                    {pendingCount}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="products" className="flex items-center gap-2 px-6 py-2 rounded-md transition-all data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
                <Package className="h-4 w-4" />
                Products
              </TabsTrigger>
              <TabsTrigger value="blogs" className="flex items-center gap-2 px-6 py-2 rounded-md transition-all data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
                <BookOpen className="h-4 w-4" />
                Blogs
              </TabsTrigger>
            </TabsList>

            <TabsContent value="orders" className="mt-8">
              <OrdersTable />
            </TabsContent>

            <TabsContent value="products" className="mt-8">
              {/* ... existing products content ... */}
              <div className="grid lg:grid-cols-[1fr,400px] gap-10 items-start">
                <div>
                  <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <span className="w-2 h-6 bg-primary rounded-full" />
                    Add New Product
                  </h2>
                  <AddProductForm />
                </div>
                
                <div className="bg-brand-black text-white p-6 rounded-2xl">
                  <h3 className="font-bold text-lg mb-4 text-primary">Inventory Tips</h3>
                  <ul className="space-y-4 text-sm text-gray-300">
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">01</span>
                      <p>Use high-quality square images for better rendering on the storefront.</p>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">02</span>
                      <p>Descriptive categories help users filter products more easily.</p>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">03</span>
                      <p>Set competitive prices to attract more customers.</p>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mt-12">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <span className="w-2 h-6 bg-brand-black rounded-full" />
                  Product Inventory
                </h2>
                <InventoryTable />
              </div>
            </TabsContent>

            <TabsContent value="blogs" className="mt-8">
              <div className="max-w-4xl mx-auto">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <span className="w-2 h-6 bg-primary rounded-full" />
                  Manage Blogs
                </h2>
                <ManageBlogs />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </>
  );
};

export default Admin;
