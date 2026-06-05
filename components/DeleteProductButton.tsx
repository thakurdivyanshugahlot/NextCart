"use client";

import { useState } from "react";
import { deleteProductAction } from "@/lib/actions";

export default function DeleteProductButton({ id, title }: { id: string, title: string }) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${title}"? This will also remove it from all carts and orders.`)) {
      return;
    }

    setLoading(true);
    try {
      // Calling the SERVER ACTION directly like a function
      const result = await deleteProductAction(id);
      if (!result.success) {
        alert(result.message);
      }
    } catch (error: any) {
      alert(error.message || "Failed to delete product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="text-red-600 hover:text-red-800 font-medium ml-4 disabled:opacity-50"
    >
      {loading ? "Deleting..." : "Delete"}
    </button>
  );
}
