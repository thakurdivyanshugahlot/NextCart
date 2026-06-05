"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

interface Product {
  id: string;
  title: string;
  description: string | null;
  price: number;
  stock: number;
  image: string | null;
  category: string | null;
}

export default function ProductDetailClient({ product }: { product: Product }) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const addToCart = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      });

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
        router.refresh();
      } else {
        if (response.status === 401) {
          router.push("/login");
        } else {
          alert("Failed to add to cart");
        }
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid md:grid-cols-2 gap-8">
        <div className="relative aspect-square bg-card rounded-lg overflow-hidden border border-border">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.title}
              fill
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground">
              No Image
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <span className="text-sm text-primary font-medium uppercase tracking-wider">
              {product.category}
            </span>
            <h1 className="text-3xl font-bold mt-1 text-foreground">{product.title}</h1>
          </div>

          <p className="text-2xl font-semibold text-primary">
            ${(product.price / 100).toFixed(2)}
          </p>

          <p className="text-muted-foreground leading-relaxed">{product.description}</p>

          <div className="mt-4">
            <p className={`text-sm ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
            </p>
          </div>

          <button
            onClick={addToCart}
            disabled={product.stock === 0 || loading}
            className={`mt-6 py-3 px-8 rounded-lg font-semibold transition-colors disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed ${
              success ? "bg-green-600 hover:bg-green-700 text-white" : "bg-primary text-primary-foreground hover:opacity-90"
            }`}
          >
            {loading ? "Adding..." : success ? "Added to Cart!" : "Add to Cart"}
          </button>
          
          {success && (
            <p className="text-green-600 text-sm font-medium animate-pulse">
              Product added to your cart successfully!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
