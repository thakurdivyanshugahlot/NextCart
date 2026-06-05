import { neon } from "@neondatabase/serverless";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function checkTables() {
  const sql = neon(process.env.DATABASE_URL!);
  
  const tables = await sql`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public'
  `;
  
  console.log("Existing tables in public schema:");
  console.log(tables.map(t => t.table_name));
}

checkTables().catch(console.error);
