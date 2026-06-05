import { db } from "@/db";
import { products } from "@/db/schema";
import AdminProductsClient from "./AdminProductsClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const allProducts = await db.select().from(products).orderBy(products.createdAt);

  return <AdminProductsClient initialProducts={allProducts as any} />;
}
