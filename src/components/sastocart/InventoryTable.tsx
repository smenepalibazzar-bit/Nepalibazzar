import { useEffect, useState, useRef } from "react";
import { supabase } from "@/utils/supabase/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trash2, Edit, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ProductForm } from "./ProductForm";

interface Product {
  id: string;
  name: string;
  image_url: string;
  image_urls?: string[];
  category: string;
  price: number;
  stock: number;
}

export const InventoryTable = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingIds, setUpdatingIds] = useState<Set<string>>(new Set());
  const previousProducts = useRef<Product[]>([]);

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProducts(data || []);
      previousProducts.current = data || [];
    } catch (error: any) {
      toast.error("Failed to fetch products: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();

    const channel = supabase
      .channel("inventory-changes")
      .on(
        "postgres_changes",
        { event: "*", table: "products" },
        () => {
          // Only refetch if we are not currently updating an item locally
          if (updatingIds.size === 0) {
            fetchProducts();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [updatingIds.size]);

  const handleStockUpdate = async (id: string, newStock: number) => {
    const originalProduct = previousProducts.current.find(p => p.id === id);
    if (originalProduct && originalProduct.stock === newStock) return;

    setUpdatingIds(prev => new Set(prev).add(id));
    
    try {
      const { error } = await supabase
        .from("products")
        .update({ stock: newStock })
        .eq("id", id);

      if (error) throw error;

      toast.success("Stock updated", {
        duration: 1500,
        className: "bg-green-50 border-green-200 text-green-800",
      });
      
      // Update previous products reference
      previousProducts.current = products.map(p => 
        p.id === id ? { ...p, stock: newStock } : p
      );
    } catch (error: any) {
      toast.error("Update failed: " + error.message);
      // Revert local state
      setProducts(prev => prev.map(p => 
        p.id === id ? { ...p, stock: originalProduct?.stock || 0 } : p
      ));
    } finally {
      setUpdatingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleLocalStockChange = (id: string, value: string) => {
    const newStock = parseInt(value) || 0;
    setProducts(prev => prev.map(p => 
      p.id === id ? { ...p, stock: newStock } : p
    ));
  };

  const handleDelete = async (id: string, force = false) => {
    try {
      setUpdatingIds(prev => new Set(prev).add(id));
      
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", id);

      if (error) {
        // Foreign key constraint error code (23503)
        if (error.code === "23503") {
          const proceed = window.confirm(
            "This product is linked to existing order records. Deleting it will also remove it from those order histories. Proceed with Force Delete?"
          );
          
          if (proceed) {
            // 1. Delete from order_items first
            const { error: itemsError } = await supabase
              .from("order_items")
              .delete()
              .eq("product_id", id);
            
            if (itemsError) throw itemsError;

            // 2. Retry product deletion
            const { error: retryError } = await supabase
              .from("products")
              .delete()
              .eq("id", id);
            
            if (retryError) throw retryError;

            toast.success("Product and related order links removed");
            setProducts(prev => prev.filter((p) => p.id !== id));
            return;
          } else {
            return; // User cancelled
          }
        }
        throw error;
      }

      toast.success("Product deleted successfully");
      setProducts(prev => prev.filter((p) => p.id !== id));
    } catch (error: any) {
      console.error("Deletion error:", error);
      toast.error(error.message);
    } finally {
      setUpdatingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  if (loading) {
    return <div className="p-8 text-center flex flex-col items-center gap-4">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="text-muted-foreground">Loading inventory...</p>
    </div>;
  }

  return (
    <div className="rounded-xl border border-brand-black/10 bg-white overflow-hidden shadow-sm">
      <Table>
        <TableHeader className="bg-brand-black">
          <TableRow className="hover:bg-brand-black border-brand-black/10">
            <TableHead className="text-white font-bold">ID</TableHead>
            <TableHead className="text-white font-bold">Image</TableHead>
            <TableHead className="text-white font-bold">Name</TableHead>
            <TableHead className="text-white font-bold">Category</TableHead>
            <TableHead className="text-white font-bold text-right">Price</TableHead>
            <TableHead className="text-white font-bold text-center w-[150px]">Stock</TableHead>
            <TableHead className="text-white font-bold text-center">Status</TableHead>
            <TableHead className="text-white font-bold text-center">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                No products found in inventory.
              </TableCell>
            </TableRow>
          ) : (
            products.map((product) => {
              const isUpdating = updatingIds.has(product.id);
              const isLowStock = product.stock > 0 && product.stock < 5;
              const isOutOfStock = product.stock === 0;

              return (
                <TableRow 
                  key={product.id} 
                  className={cn(
                    "border-brand-black/5 transition-all duration-300",
                    isUpdating ? "opacity-50 bg-muted/50" : "hover:bg-orange-50/30",
                    isOutOfStock && "bg-red-50/20"
                  )}
                >
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {product.id.substring(0, 8)}...
                  </TableCell>
                  <TableCell>
                    <div className="h-10 w-10 rounded-md border border-border overflow-hidden bg-muted shadow-sm">
                      <img
                        src={product.image_urls?.[0] || product.image_url}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold text-brand-black">{product.name}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-muted text-muted-foreground">
                      {product.category}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-bold text-brand-black">
                    Rs. {product.price.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="relative flex items-center justify-center">
                      <Input
                        type="number"
                        value={product.stock}
                        onChange={(e) => handleLocalStockChange(product.id, e.target.value)}
                        onBlur={(e) => handleStockUpdate(product.id, parseInt(e.target.value) || 0)}
                        className={cn(
                          "w-20 text-center font-bold border-transparent bg-transparent hover:border-border focus:border-primary focus:ring-1 focus:ring-primary h-8 transition-all",
                          isOutOfStock ? "text-red-600" : isLowStock ? "text-orange-500" : "text-brand-black"
                        )}
                        disabled={isUpdating}
                      />
                      {isUpdating && (
                        <Loader2 className="h-3 w-3 animate-spin absolute right-0 text-primary" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    {isOutOfStock ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">
                        <AlertCircle className="h-3 w-3" />
                        Out of Stock
                      </span>
                    ) : isLowStock ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-700 border border-orange-200">
                        Low Stock
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">
                        In Stock
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            aria-label="Edit product"
                            className="h-8 w-8 text-primary border-primary/20 hover:bg-primary/5 hover:text-primary-hover hover:border-primary/40 transition-all"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle className="text-2xl font-extrabold text-brand-black flex items-center gap-2">
                              <Edit className="h-6 w-6 text-primary" />
                              Edit Product
                            </DialogTitle>
                          </DialogHeader>
                          <ProductForm 
                            initialData={product} 
                            onSuccess={() => {
                              // Force a refetch after successful edit
                              fetchProducts();
                            }} 
                          />
                        </DialogContent>
                      </Dialog>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            aria-label="Delete product"
                            className="h-8 w-8 text-red-500 border-red-200 hover:bg-red-50 hover:text-red-600 hover:border-red-300 transition-all"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="border-brand-black/20">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="text-brand-black">Delete Product</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete <strong>{product.name}</strong>? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="border-brand-black/10 hover:bg-muted">Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(product.id)}
                              className="bg-red-600 hover:bg-red-700 text-white"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
};
