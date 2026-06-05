import { db } from "@/db";
import { products } from "@/db/schema";
import { desc } from "drizzle-orm";
import Hero from "@/components/Hero";
import NewArrivals from "@/components/NewArrivals";
import Benefits from "@/components/Benefits";
import Newsletter from "@/components/Newsletter";

export const revalidate = 60;

async function getLatestProducts() {
  try {
    const latestProducts = await db.query.products.findMany({
      orderBy: [desc(products.createdAt)],
      limit: 4,
    });
    return latestProducts;
  } catch (error) {
    console.error("Error fetching latest products:", error);
    return [];
  }
}

export default async function Home() {
  const latestProducts = await getLatestProducts();

  return (
    <div className="space-y-24 pb-20">
      <Hero />
      <NewArrivals products={latestProducts} />
      <Benefits />
      <Newsletter />
    </div>
  );
}
