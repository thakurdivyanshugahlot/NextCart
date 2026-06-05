import { db } from "@/db";
import { products } from "@/db/schema";
import { sql } from "drizzle-orm";
import Link from "next/link";

// app/admin/page.tsx
export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [productCount] = await db.select({ count: sql<number>`count(*)` }).from(products);
  const [stockStats] = await db.select({ 
    totalStock: sql<number>`sum(${products.stock})`,
    avgPrice: sql<number>`avg(${products.price})`
  }).from(products);

  const stats = [
    { name: 'Total Products', value: productCount.count || 0 },
    { name: 'Total Stock', value: stockStats.totalStock || 0 },
    { name: 'Average Price', value: `$${((stockStats.avgPrice || 0) / 100).toFixed(2)}` },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground text-sm">Overview of your store's performance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {stats.map((item) => (
          <div key={item.name} className="bg-card p-6 rounded-xl border border-border shadow-sm">
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{item.name}</p>
            <p className="text-3xl font-bold text-primary mt-2">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-accent border border-border rounded-xl p-6">
        <h2 className="font-semibold text-primary mb-2">Quick Actions</h2>
        <div className="flex gap-4">
          <Link
            href="/admin/products/create"
            className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-colors"
          >
            Add New Product
          </Link>
          <Link
            href="/admin/products"
            className="bg-card text-primary border border-primary/20 px-4 py-2 rounded-lg text-sm font-medium hover:bg-accent transition-colors"
          >
            Manage Inventory
          </Link>
        </div>
      </div>
    </div>
  );
}
