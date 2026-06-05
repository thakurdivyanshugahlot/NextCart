import { db } from "@/db";
import { cartItems, orders, orderItems, products } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-cookies";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  // To simulate a transaction (Dummy Transaction), we track changes to manually revert if needed
  const inventoryToRevert: { productId: string; originalStock: number }[] = [];
  const itemsCreated: { orderId?: string; orderItemIds: string[] } = { orderItemIds: [] };

  try {
    // 1. Get all cart items for the user
    const userCartItems = await db.query.cartItems.findMany({
      where: eq(cartItems.userId, session.id),
      with: {
        product: true,
      },
    });

    if (userCartItems.length === 0) {
      return NextResponse.json({ success: false, message: "Cart is empty" }, { status: 400 });
    }

    // 2. Validate stock and calculate total
    let totalOrderPrice = 0;
    for (const item of userCartItems) {
      if (item.product.stock < item.quantity) {
        return NextResponse.json(
          { 
            success: false, 
            message: `Insufficient stock for ${item.product.title}. Available: ${item.product.stock}` 
          }, 
          { status: 400 }
        );
      }
      totalOrderPrice += item.product.price * item.quantity;
    }

    // 3. Create the order
    const [newOrder] = await db
      .insert(orders)
      .values({
        userId: session.id,
        totalPrice: totalOrderPrice,
        status: "Pending",
      })
      .returning();
    
    itemsCreated.orderId = newOrder.id;

    // 4. Create order items and update product stock
    for (const item of userCartItems) {
      // Record original stock for potential rollback
      inventoryToRevert.push({ 
        productId: item.productId, 
        originalStock: item.product.stock 
      });

      // Insert order item
      const [orderItem] = await db.insert(orderItems).values({
        orderId: newOrder.id,
        productId: item.productId,
        quantity: item.quantity,
        priceAtTime: item.product.price,
      }).returning();
      
      itemsCreated.orderItemIds.push(orderItem.id);

      // Update product stock
      await db
        .update(products)
        .set({
          stock: item.product.stock - item.quantity,
          updatedAt: new Date(),
        })
        .where(eq(products.id, item.productId));
    }

    // 5. Clear the cart
    await db.delete(cartItems).where(eq(cartItems.userId, session.id));

    return NextResponse.json({
      success: true,
      message: "Order placed successfully (Manual Sync)",
      data: {
        orderId: newOrder.id,
        total: totalOrderPrice,
      },
    });

  } catch (error: any) {
    console.error("Checkout error, attempting manual rollback:", error);

    // MANUAL ROLLBACK (Dummy Transaction Logic)
    try {
      // Revert stock changes
      for (const revert of inventoryToRevert) {
        await db.update(products)
          .set({ stock: revert.originalStock })
          .where(eq(products.id, revert.productId));
      }

      // Delete created items to clean up
      if (itemsCreated.orderId) {
        await db.delete(orders).where(eq(orders.id, itemsCreated.orderId));
      }
      // orderItems will be deleted automatically due to CASCADE in schema
      
      console.log("Manual rollback successful");
    } catch (rollbackError) {
      console.error("Critical: Manual rollback failed!", rollbackError);
    }

    return NextResponse.json(
      { success: false, message: "Transaction failed. Inventory has been manually restored." },
      { status: 500 }
    );
  }
}
