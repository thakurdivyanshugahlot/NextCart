import { db } from "@/db";
import { products } from "@/db/schema";
import ProductCard from "@/components/ProductCard";

// INCREMENTAL STATIC REGENERATION (ISR)
// This page will be generated as a static page at build time, 
// but will be revalidated in the background at most every 60 seconds.
export const revalidate = 60;

export default async function ProductsPage() {
  console.log("Fetching products for /products page...");
  const allProducts = await db.query.products.findMany({
    orderBy: (products, { asc }) => [asc(products.createdAt)],
  });

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border/50 pb-8">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight">Our Collection</h1>
          <p className="text-muted-foreground mt-2 text-lg">Browse our curated selection of high-quality products.</p>
        </div>
        <div className="bg-secondary/50 px-4 py-2 rounded-full text-sm font-medium text-primary">
          {allProducts.length} Objects found
        </div>
      </div>

      {allProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {allProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-xl border border-dashed border-border">
          <h2 className="text-xl font-semibold text-foreground mb-2">No products found</h2>
          <p className="text-muted-foreground">Check back later or try a different category.</p>
        </div>
      )}
    </div>
  );
}
