"use server";

import { db } from "@/db";
import { products, users, cartItems, orders } from "@/db/schema";
import { eq, inArray, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { verifyAdmin, getSession } from "./auth-cookies";

/**
 * SERVER ACTIONS vs API ROUTES:
 * 
 * 1. API Routes (/api/*): 
 *    - Standard REST endpoints accessible from anywhere (web, mobile, external scripts).
 *    - Require manual 'fetch' calls from the client.
 *    - Better for decoupled systems or when building a public API.
 * 
 * 2. Server Actions ("use server"):
 *    - Integrated directly into the Next.js component tree.
 *    - Can be called as standard async functions.
 *    - Automatically handle CSRF protection.
 *    - Best for direct UI interactions (form submissions, simple state changes).
 *    - Tight integration with Next.js Cache (revalidatePath, revalidateTag).
 */

export async function deleteProductAction(id: string) {
  // Authorization check using our utility
  const isAdmin = await verifyAdmin();
  if (!isAdmin) {
    throw new Error("Unauthorized: Only admins can delete products.");
  }

  try {
    await db.delete(products).where(eq(products.id, id));
    
    // INCREMENTAL STATIC REGENERATION (ISR):
    revalidatePath("/products");
    revalidatePath("/admin/products");
    revalidatePath("/");
    
    return { success: true, message: "Product deleted via Server Action" };
  } catch (error) {
    console.error("Delete action error:", error);
    return { success: false, message: "Failed to delete product" };
  }
}

export async function updateStockAction(id: string, newStock: number) {
  const isAdmin = await verifyAdmin();
  if (!isAdmin) throw new Error("Unauthorized");

  try {
    await db.update(products)
      .set({ stock: newStock, updatedAt: new Date() })
      .where(eq(products.id, id));

    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/admin/products");

    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

/**
 * NEW SERVER ACTIONS FOR ENHANCED FUNCTIONALITY
 */

// 1. Update Order Status (Admin Only)
export async function updateOrderStatusAction(orderId: string, status: "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled") {
  const isAdmin = await verifyAdmin();
  if (!isAdmin) throw new Error("Unauthorized");

  try {
    await db.update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, orderId));

    revalidatePath("/orders");
    return { success: true, message: `Order status updated to ${status}` };
  } catch (error) {
    return { success: false, message: "Failed to update order status" };
  }
}

// 2. Update User Profile
export async function updateProfileAction(data: { name?: string; profileIcon?: string }) {
  const session = await getSession();
  if (!session) throw new Error("Not authenticated");

  try {
    await db.update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, session.id));

    revalidatePath("/profile");
    return { success: true, message: "Profile updated successfully" };
  } catch (error) {
    return { success: false, message: "Failed to update profile" };
  }
}

// 3. Add to Cart (Direct Action)
export async function addToCartAction(productId: string, quantity: number = 1) {
  const session = await getSession();
  if (!session) return { success: false, message: "Please login to add items to cart", redirect: "/login" };

  try {
    // Check if item already exists in cart for this user
    const existingItem = await db.query.cartItems.findFirst({
      where: and(
        eq(cartItems.userId, session.id),
        eq(cartItems.productId, productId)
      )
    });

    if (existingItem) {
      await db.update(cartItems)
        .set({ 
          quantity: existingItem.quantity + quantity,
          updatedAt: new Date() 
        })
        .where(eq(cartItems.id, existingItem.id));
    } else {
      await db.insert(cartItems).values({
        userId: session.id,
        productId,
        quantity,
      });
    }

    revalidatePath("/cart");
    return { success: true, message: "Added to cart" };
  } catch (error) {
    return { success: false, message: "Failed to add to cart" };
  }
}

// 4. Toggle User Admin Role (Admin Only)
export async function toggleAdminRoleAction(userId: string, newRole: "user" | "admin") {
  const isAdmin = await verifyAdmin();
  if (!isAdmin) throw new Error("Unauthorized");

  try {
    await db.update(users)
      .set({ role: newRole, updatedAt: new Date() })
      .where(eq(users.id, userId));

    revalidatePath("/admin");
    return { success: true, message: `User role updated to ${newRole}` };
  } catch (error) {
    return { success: false, message: "Failed to update user role" };
  }
}

// 5. Bulk Delete Products (Admin Only)
export async function bulkDeleteProductsAction(ids: string[]) {
  const isAdmin = await verifyAdmin();
  if (!isAdmin) throw new Error("Unauthorized");

  try {
    await db.delete(products).where(inArray(products.id, ids));

    revalidatePath("/products");
    revalidatePath("/admin/products");
    revalidatePath("/");

    return { success: true, message: `${ids.length} products deleted successfully` };
  } catch (error) {
    return { success: false, message: "Failed to bulk delete products" };
  }
}
