import { neon } from "@neondatabase/serverless";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function fix() {
  const sql = neon(process.env.DATABASE_URL!);
  
  console.log("Cleaning up product categories...");
  
  // Using tagged template literals as required by @neondatabase/serverless
  await sql`UPDATE products SET category = 'Electronics' WHERE TRIM(category) ILIKE 'electronics'`;
  await sql`UPDATE products SET category = 'Clothing' WHERE TRIM(category) ILIKE 'clothing'`;
  await sql`UPDATE products SET category = 'Home & Kitchen' WHERE TRIM(category) ILIKE 'home & kitchen'`;
  await sql`UPDATE products SET category = 'Books' WHERE TRIM(category) ILIKE 'books'`;
  await sql`UPDATE products SET category = 'Beauty' WHERE TRIM(category) ILIKE 'beauty'`;
  await sql`UPDATE products SET category = 'Sports & Outdoors' WHERE TRIM(category) ILIKE 'sports & outdoors'`;

  console.log("Done! You can now run 'npx drizzle-kit push' again.");
}

fix().catch(console.error);
