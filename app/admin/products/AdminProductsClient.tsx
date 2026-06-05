"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { bulkDeleteProductsAction } from "@/lib/actions";
import DeleteProductButton from "@/components/DeleteProductButton";

interface Product {
  id: string;
  title: string;
  image: string | null;
  category: string;
  price: number;
  stock: number;
}

export default function AdminProductsClient({ initialProducts }: { initialProducts: Product[] }) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} products?`)) return;
    
    setLoading(true);
    const result = await bulkDeleteProductsAction(selectedIds);
    setLoading(false);

    if (result.success) {
      setSelectedIds([]);
      // revalidatePath in the action will update the server component data
    } else {
      alert(result.message);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-foreground">Products</h1>
          {selectedIds.length > 0 && (
            <button
              onClick={handleBulkDelete}
              disabled={loading}
              className="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              {loading ? "Deleting..." : `Delete Selected (${selectedIds.length})`}
            </button>
          )}
        </div>
        <Link
          href="/admin/products/create"
          className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-colors"
        >
          Add Product
        </Link>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th className="px-6 py-4 font-semibold text-foreground w-10">
                  <input 
                    type="checkbox"
                    onChange={(e) => {
                      if (e.target.checked) setSelectedIds(initialProducts.map(p => p.id));
                      else setSelectedIds([]);
                    }}
                    checked={selectedIds.length === initialProducts.length && initialProducts.length > 0}
                  />
                </th>
                <th className="px-6 py-4 font-semibold text-foreground">Product</th>
                <th className="px-6 py-4 font-semibold text-foreground">Category</th>
                <th className="px-6 py-4 font-semibold text-foreground">Price</th>
                <th className="px-6 py-4 font-semibold text-foreground">Stock</th>
                <th className="px-6 py-4 font-semibold text-foreground text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {initialProducts.length > 0 ? (
                initialProducts.map((product) => (
                  <tr key={product.id} className={`hover:bg-accent transition-colors ${selectedIds.includes(product.id) ? 'bg-accent/50' : ''}`}>
                    <td className="px-6 py-4">
                      <input 
                        type="checkbox" 
                        checked={selectedIds.includes(product.id)}
                        onChange={() => toggleSelect(product.id)}
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-10 h-10 rounded overflow-hidden bg-muted flex-shrink-0 border border-border">
                          {product.image && (
                            <Image
                              src={product.image}
                              alt={product.title}
                              fill
                              className="object-cover"
                            />
                          )}
                        </div>
                        <span className="font-medium text-foreground line-clamp-1">
                          {product.title}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground uppercase text-xs tracking-wider">
                      {product.category}
                    </td>
                    <td className="px-6 py-4 text-foreground font-medium">
                      ${(product.price / 100).toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        product.stock > 10 
                        ? 'bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400' 
                        : product.stock > 0 
                        ? 'bg-yellow-100 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-400' 
                        : 'bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400'
                      }`}>
                        {product.stock} in stock
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/admin/products/edit/${product.id}`}
                        className="text-primary hover:opacity-80 font-medium"
                      >
                        Edit
                      </Link>
                      <DeleteProductButton id={product.id} title={product.title} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    No products found. Start by adding one!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
