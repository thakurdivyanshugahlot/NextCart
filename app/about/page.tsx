import { db } from "@/db";
import { products } from "@/db/schema";
import { sql } from "drizzle-orm";

// STATIC SITE GENERATION (SSG)
// This page is purely static. In a real scenario, we might fetch 
// some company-wide stats that don't change often.
export default async function AboutPage() {
  // Simulating fetching static data for SSG
  const [stats] = await db.select({
    count: sql<number>`count(*)`
  }).from(products);

  return (
    <div className="max-w-4xl mx-auto py-12">
      <section className="text-center mb-16">
        <h1 className="text-4xl font-extrabold text-foreground mb-4">About NextCart</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          We are dedicated to providing the best shopping experience with modern technology and premium products.
        </p>
      </section>

      <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
        <div>
          <h2 className="text-2xl font-bold mb-4 text-foreground">Our Mission</h2>
          <p className="text-muted-foreground mb-4">
            Founded in 2026, NextCart started with a simple goal: to build an e-commerce platform that is fast, secure, and beautiful. We leverage the power of Next.js and high-performance databases to ensure you never have to wait.
          </p>
          <div className="bg-accent p-6 rounded-xl border border-border">
            <p className="text-primary font-bold text-lg">Current Catalog Size</p>
            <p className="text-3xl font-black text-primary">{stats?.count || 0} Products</p>
            <p className="text-muted-foreground text-sm mt-1">Updated at build time via SSG</p>
          </div>
        </div>
        <div className="bg-muted aspect-video rounded-2xl flex items-center justify-center text-muted-foreground border border-border">
          [Company Image Placeholder]
        </div>
      </div>
    </div>
  );
}
