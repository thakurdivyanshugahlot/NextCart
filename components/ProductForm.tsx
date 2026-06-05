"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { productSchema, CATEGORIES, type ProductInput } from "@/lib/validations/product";

interface ProductFormProps {
  initialData?: {
    id: string;
    title: string;
    description: string | null;
    price: number;
    stock: number;
    image: string | null;
    category: string | null;
    slug: string;
  };
}

export default function ProductForm({ initialData }: ProductFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    price: initialData?.price ? (initialData.price / 100).toString() : "",
    stock: initialData?.stock?.toString() || "0",
    image: initialData?.image || "",
    category: initialData?.category || "",
    slug: initialData?.slug || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const newData = { ...prev, [name]: value };
      // Auto-generate slug from title if it's a new product and slug wasn't manually edited
      if (name === "title" && !initialData) {
        newData.slug = value
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
      }
      return newData;
    });

    // Clear error for the field when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    // Client-side validation
    const payload = {
      ...formData,
      price: parseFloat(formData.price) ? Math.round(parseFloat(formData.price) * 100) : 0,
      stock: parseInt(formData.stock) || 0,
    };

    const validation = productSchema.safeParse(payload);
    if (!validation.success) {
      setErrors(validation.error.flatten().fieldErrors as Record<string, string[]>);
      setLoading(false);
      return;
    }

    try {
      const url = initialData 
        ? `/api/products/${initialData.id}` 
        : "/api/products";
      
      const method = initialData ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.data),
      });

      if (response.ok) {
        router.push("/admin/products");
        router.refresh();
      } else {
        const data = await response.json();
        if (data.errors) {
          setErrors(data.errors);
        } else {
          alert(data.message || "Failed to save product");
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
    <form onSubmit={handleSubmit} className="space-y-6 bg-card p-6 rounded-xl border border-border">
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-muted-foreground">Title</label>
          <input
            required
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className={`w-full px-4 py-2 rounded-lg border border-input bg-background text-foreground focus:ring-2 outline-none ${
              errors.title ? "border-red-500 focus:ring-red-200" : "focus:ring-primary/20 focus:border-primary"
            }`}
            placeholder="iPhone 15 Pro"
          />
          {errors.title && (
            <p className="text-red-500 text-xs mt-1">{errors.title[0]}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-muted-foreground">Slug</label>
          <input
            required
            type="text"
            name="slug"
            value={formData.slug}
            onChange={handleChange}
            className={`w-full px-4 py-2 rounded-lg border border-input focus:ring-2 outline-none bg-muted text-foreground ${
              errors.slug ? "border-red-500 focus:ring-red-200" : "focus:ring-primary/20 focus:border-primary"
            }`}
            placeholder="iphone-15-pro"
          />
          {errors.slug && (
            <p className="text-red-500 text-xs mt-1">{errors.slug[0]}</p>
          )}
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="block text-sm font-medium text-muted-foreground">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            className={`w-full px-4 py-2 rounded-lg border border-input bg-background text-foreground focus:ring-2 outline-none ${
              errors.description ? "border-red-500 focus:ring-red-200" : "focus:ring-primary/20 focus:border-primary"
            }`}
            placeholder="Describe your product..."
          />
          {errors.description && (
            <p className="text-red-500 text-xs mt-1">{errors.description[0]}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-muted-foreground">Price ($)</label>
          <input
            required
            type="number"
            step="0.01"
            name="price"
            value={formData.price}
            onChange={handleChange}
            className={`w-full px-4 py-2 rounded-lg border border-input bg-background text-foreground focus:ring-2 outline-none ${
              errors.price ? "border-red-500 focus:ring-red-200" : "focus:ring-primary/20 focus:border-primary"
            }`}
            placeholder="99.99"
          />
          {errors.price && (
            <p className="text-red-500 text-xs mt-1">{errors.price[0]}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-muted-foreground">Stock</label>
          <input
            required
            type="number"
            name="stock"
            value={formData.stock}
            onChange={handleChange}
            className={`w-full px-4 py-2 rounded-lg border border-input bg-background text-foreground focus:ring-2 outline-none ${
              errors.stock ? "border-red-500 focus:ring-red-200" : "focus:ring-primary/20 focus:border-primary"
            }`}
            placeholder="100"
          />
          {errors.stock && (
            <p className="text-red-500 text-xs mt-1">{errors.stock[0]}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-muted-foreground">Category</label>
          <select
            required
            name="category"
            value={formData.category}
            onChange={handleChange}
            className={`w-full px-4 py-2 rounded-lg border border-input bg-background text-foreground focus:ring-2 outline-none ${
              errors.category ? "border-red-500 focus:ring-red-200" : "focus:ring-primary/20 focus:border-primary"
            }`}
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="text-red-500 text-xs mt-1">{errors.category[0]}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-muted-foreground">Image URL</label>
          <input
            type="text"
            name="image"
            value={formData.image}
            onChange={handleChange}
            className={`w-full px-4 py-2 rounded-lg border border-input bg-background text-foreground focus:ring-2 outline-none ${
              errors.image ? "border-red-500 focus:ring-red-200" : "focus:ring-primary/20 focus:border-primary"
            }`}
            placeholder="https://example.com/image.jpg"
          />
          {errors.image && (
            <p className="text-red-500 text-xs mt-1">{errors.image[0]}</p>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-4 pt-4 border-t border-border">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-2 rounded-lg border border-border font-medium hover:bg-accent text-foreground transition-colors"
        >
          Cancel
        </button>
        <button
          disabled={loading}
          type="submit"
          className="px-6 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition-colors disabled:bg-muted disabled:text-muted-foreground"
        >
          {loading ? "Saving..." : initialData ? "Update Product" : "Create Product"}
        </button>
      </div>
    </form>
  );
}
