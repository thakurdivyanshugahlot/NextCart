import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getSession } from "@/lib/auth-cookies";
import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import StatusUpdater from "@/components/StatusUpdater";
import BuyAgainButton from "@/components/BuyAgainButton";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  try {
    const session = await getSession();

    if (!session) {
      redirect("/login");
    }

    const isAdmin = session.role === "admin";

    const userOrders = await db.query.orders.findMany({
      where: isAdmin ? undefined : eq(orders.userId, session.id),
      orderBy: [desc(orders.createdAt)],
      with: {
        user: true,
        orderItems: {
          with: {
            product: true,
          },
        },
      },
    });

    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-foreground">
          {isAdmin ? "All Customer Orders" : "My Orders"}
        </h1>

        {userOrders.length > 0 ? (
          <div className="space-y-6">
            {userOrders.map((order) => (
              <div key={order.id} className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
                <div className="bg-muted px-6 py-4 border-b border-border flex flex-wrap justify-between items-center gap-4">
                  <div className="flex gap-8">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-semibold">
                        {isAdmin ? `Customer: ${order.user?.name || "Unknown"}` : "Order Placed"}
                      </p>
                      <p className="text-sm font-medium text-foreground">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-semibold">Total</p>
                      <p className="text-sm font-medium text-foreground">${(order.totalPrice / 100).toFixed(2)}</p>
                    </div>
                  </div>
                  <div>
                    {isAdmin ? (
                      <StatusUpdater orderId={order.id} currentStatus={order.status} />
                    ) : (
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                        order.status === "Delivered" ? "bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400" :
                        order.status === "Cancelled" ? "bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400" :
                        "bg-accent text-primary"
                      }`}>
                        {order.status}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="space-y-4">
                    {order.orderItems.map((item) => (
                      <div key={item.id} className="flex gap-4 items-center">
                        <div className="relative w-16 h-16 bg-muted rounded-lg overflow-hidden border border-border flex-shrink-0">
                          {item.product?.image ? (
                            <Image
                              src={item.product.image}
                              alt={item.product.title || "Product"}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[10px] text-muted-foreground">No Image</div>
                          )}
                        </div>
                        <div className="flex-grow">
                          <h4 className="font-medium text-foreground line-clamp-1">{item.product?.title || "Deleted Product"}</h4>
                          <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-foreground">
                            ${(item.priceAtTime / 100).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-6 pt-6 border-t border-border flex justify-end">
                    {order.orderItems[0]?.productId && (
                      <BuyAgainButton productId={order.orderItems[0].productId} />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-border">
            <div className="text-6xl mb-4">📦</div>
            <h2 className="text-2xl font-bold mb-2 text-foreground">No orders found</h2>
            <p className="text-muted-foreground mb-8">You haven't placed any orders yet.</p>
            <Link
              href="/products"
              className="inline-block bg-primary text-primary-foreground px-8 py-3 rounded-lg font-bold hover:opacity-90 transition-colors"
            >
              Explore Products
            </Link>
          </div>
        )}
      </div>
    );
  } catch (error: any) {
    console.error("Orders page error:", error);
    return (
      <div className="max-w-4xl mx-auto p-20 text-center bg-card rounded-2xl border border-border">
        <h1 className="text-2xl font-bold text-red-600">Failed to load orders</h1>
        <p className="text-muted-foreground mt-2">There was an error fetching your order history.</p>
        <Link href="/" className="text-primary hover:underline mt-6 inline-block font-medium">Return to Store</Link>
      </div>
    );
  }
}
