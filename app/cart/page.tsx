"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

interface CartItem {
  id: string;
  quantity: number;
  product: {
    id: string;
    title: string;
    price: number;
    image: string | null;
  };
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const router = useRouter();

  const fetchCart = async () => {
    try {
      const response = await fetch("/api/cart");
      if (response.ok) {
        const result = await response.json();
        setItems(result.data);
      } else if (response.status === 401) {
        router.push("/login");
      }
    } catch (error) {
      console.error("Failed to fetch cart:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleCheckout = async () => {
    setIsCheckingOut(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
      });
      const result = await response.json();

      if (response.ok) {
        alert("Order placed successfully!");
        router.push("/orders");
        router.refresh();
      } else {
        alert(result.message || "Checkout failed");
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert("An error occurred during checkout");
    } finally {
      setIsCheckingOut(false);
    }
  };

  const updateQuantity = async (id: string, newQuantity: number) => {
    try {
      const response = await fetch(`/api/cart/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: newQuantity }),
      });
      if (response.ok) {
        fetchCart();
      }
    } catch (error) {
      console.error("Failed to update quantity:", error);
    }
  };

  const removeItem = async (id: string) => {
    try {
      const response = await fetch(`/api/cart/${id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        fetchCart();
      }
    } catch (error) {
      console.error("Failed to remove item:", error);
    }
  };

  const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  if (loading) {
    return <div className="text-center py-20">Loading your cart...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-foreground">Shopping Cart</h1>

      {items.length > 0 ? (
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-4">
            {items.map((item) => (
              <div key={item.id} className="flex gap-4 bg-card p-4 rounded-xl border border-border">
                <div className="relative w-24 h-24 bg-muted rounded-lg overflow-hidden border border-border flex-shrink-0">
                  {item.product.image ? (
                    <Image
                      src={item.product.image}
                      alt={item.product.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">No Image</div>
                  )}
                </div>
                <div className="flex-grow">
                  <h3 className="font-semibold text-foreground line-clamp-1">{item.product.title}</h3>
                  <p className="text-primary font-bold mt-1">
                    ${(item.product.price / 100).toFixed(2)}
                  </p>
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center border border-border rounded-lg bg-background">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="px-3 py-1 hover:bg-accent"
                      >
                        -
                      </button>
                      <span className="px-3 py-1 border-x border-border min-w-[3rem] text-center text-foreground">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="px-3 py-1 hover:bg-accent"
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-red-500 text-sm hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-card p-6 rounded-xl border border-border h-fit sticky top-24">
            <h2 className="text-xl font-bold mb-4 text-foreground">Order Summary</h2>
            <div className="space-y-2 pb-4 border-b border-border">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-foreground">${(subtotal / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="text-green-600 font-medium">Free</span>
              </div>
            </div>
            <div className="flex justify-between pt-4 mb-6">
              <span className="text-lg font-bold text-foreground">Total</span>
              <span className="text-lg font-bold text-foreground">${(subtotal / 100).toFixed(2)}</span>
            </div>
            <button 
              onClick={handleCheckout}
              disabled={isCheckingOut}
              className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-bold hover:opacity-90 transition-colors disabled:bg-muted disabled:text-muted-foreground"
            >
              {isCheckingOut ? "Processing..." : "Proceed to Checkout"}
            </button>
            <Link
              href="/products"
              className="block text-center text-sm text-muted-foreground mt-4 hover:underline"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-border">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-2xl font-bold mb-2 text-foreground">Your cart is empty</h2>
          <p className="text-muted-foreground mb-8">Looks like you haven't added anything to your cart yet.</p>
          <Link
            href="/products"
            className="inline-block bg-primary text-primary-foreground px-8 py-3 rounded-lg font-bold hover:opacity-90 transition-colors"
          >
            Start Shopping
          </Link>
        </div>
      )}
    </div>
  );
}
