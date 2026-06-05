import { z } from "zod";

export const CATEGORIES = [
"Electronics",
  "Clothing",
  "Home & Kitchen",
  "Books",
  "Beauty",
  "Sports & Outdoors",
] as const;

export const productSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(255),
  slug: z.string().min(3).max(255).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
  description: z.string().optional().nullable(),
  price: z.number().int().positive("Price must be a positive integer"),
  stock: z.number().int().min(0, "Stock cannot be negative"),
  image: z.string().url("Invalid image URL").optional().nullable().or(z.literal("")),
  category: z.enum(CATEGORIES).refine(
  (value) => CATEGORIES.includes(value),
  { message: "Please select a valid category" }
),
});

export type ProductInput = z.infer<typeof productSchema>;
