"use client";

import { useState } from "react";
import { addToCartAction } from "@/lib/actions";
import { useRouter } from "next/navigation";

export default function BuyAgainButton({ productId }: { productId: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleBuyAgain = async () => {
    setLoading(true);
    const result = await addToCartAction(productId);
    setLoading(false);

    if (result.success) {
      router.push("/cart");
    } else if (result.redirect) {
      router.push(result.redirect);
    } else {
      alert(result.message);
    }
  };

  return (
    <button
      onClick={handleBuyAgain}
      disabled={loading}
      className="text-sm text-primary font-medium hover:underline disabled:opacity-50"
    >
      {loading ? "Adding..." : "Buy it again"}
    </button>
  );
}
