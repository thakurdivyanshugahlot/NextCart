import { db } from "@/db";
import { products } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import ProductForm from "@/components/ProductForm";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const productList = await db
    .select()
    .from(products)
    .where(eq(products.id, id));

  if (!productList.length) {
    notFound();
  }

  const product = productList[0];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Edit Product</h1>
        <p className="text-muted-foreground text-sm">Update the details for "{product.title}".</p>
      </div>
      <ProductForm initialData={product} />
    </div>
  );
}
