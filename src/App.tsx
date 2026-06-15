import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import Admin from "./pages/Admin.tsx";
import NotFound from "./pages/NotFound.tsx";
import Product from "./pages/Product.tsx";
import MyOrders from "./pages/MyOrders.tsx";
import MyProfile from "./pages/MyProfile.tsx";
import Blog from "./pages/Blog.tsx";
import BlogPost from "./pages/BlogPost.tsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.tsx";
import TermsOfService from "./pages/TermsOfService.tsx";

import ClerkTest from "./pages/ClerkTest.tsx";
import { AdminGuard } from "./components/sastocart/AdminGuard.tsx";
import { UserGuard } from "./components/sastocart/UserGuard.tsx";
import { CartProvider } from "./hooks/use-cart.tsx";

import { useState } from "react";
import { Header } from "./components/sastocart/Header.tsx";
import { UserSidebar } from "./components/sastocart/UserSidebar.tsx";
import { Footer } from "./components/sastocart/Footer.tsx";

const queryClient = new QueryClient();

const App = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <CartProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <div className="flex flex-col min-h-screen">
              <Header onMenuClick={() => setSidebarOpen(true)} />
              <UserSidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />
              
              <main className="flex-grow">
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/blog" element={<Blog />} />
                  <Route path="/blog/:id" element={<BlogPost />} />
                  <Route path="/privacy" element={<PrivacyPolicy />} />
                  <Route path="/terms" element={<TermsOfService />} />
                  <Route path="/product/:id" element={<Product />} />
                  <Route 
                    path="/my-orders" 
                    element={
                      <UserGuard>
                        <MyOrders />
                      </UserGuard>
                    } 
                  />
                  <Route 
                    path="/my-profile" 
                    element={
                      <UserGuard>
                        <MyProfile />
                      </UserGuard>
                    } 
                  />
                  <Route 
                    path="/admin" 
                    element={
                      <AdminGuard>
                        <Admin />
                      </AdminGuard>
                    } 
                  />

                  <Route path="/clerk-test" element={<ClerkTest />} />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>

              <Footer />
            </div>
          </BrowserRouter>
        </CartProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
