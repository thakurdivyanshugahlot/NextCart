import Link from 'next/link';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row gap-8">
      <aside className="w-full md:w-64 flex-shrink-0">
        <div className="bg-card rounded-xl border border-border p-4 sticky top-8">
          <h2 className="font-bold text-lg mb-4 px-2 text-foreground">Admin Panel</h2>
          <nav className="flex flex-col gap-1">
            <Link
              href="/admin"
              className="px-4 py-2 rounded-lg hover:bg-accent transition-colors font-medium text-muted-foreground hover:text-primary"
            >
              Dashboard
            </Link>
            <Link
              href="/admin/products"
              className="px-4 py-2 rounded-lg hover:bg-accent transition-colors font-medium text-muted-foreground hover:text-primary"
            >
              Manage Products
            </Link>
            <Link
              href="/orders"
              className="px-4 py-2 rounded-lg hover:bg-accent transition-colors font-medium text-muted-foreground hover:text-primary"
            >
              View Orders
            </Link>
          </nav>
        </div>
      </aside>
      <div className="flex-grow text-foreground">
        {children}
      </div>
    </div>
  );
}
