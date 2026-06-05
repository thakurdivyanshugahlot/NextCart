import { db } from "@/db";
import { cartItems } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-cookies";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const items = await db.query.cartItems.findMany({
      where: eq(cartItems.userId, session.id),
      with: {
        product: true,
      },
    });

    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    return NextResponse.json({ success: false, message: "Failed to fetch cart" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { productId, quantity = 1 } = await req.json();

    // Check if item already exists
    const existing = await db
      .select()
      .from(cartItems)
      .where(and(eq(cartItems.userId, session.id), eq(cartItems.productId, productId)))
      .limit(1);

    if (existing.length > 0) {
      const updated = await db
        .update(cartItems)
        .set({ quantity: existing[0].quantity + quantity, updatedAt: new Date() })
        .where(eq(cartItems.id, existing[0].id))
        .returning();
      return NextResponse.json({ success: true, data: updated[0] });
    }

    const newItem = await db
      .insert(cartItems)
      .values({
        userId: session.id,
        productId,
        quantity,
      })
      .returning();

    return NextResponse.json({ success: true, data: newItem[0] }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, message: "Failed to add to cart" }, { status: 500 });
  }
}
