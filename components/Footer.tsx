import Link from "next/link";


export default function Footer() {
  return (
    <footer className="bg-background border-t border-border/50 py-20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1">
            <Link href="/" className="text-2xl font-bold text-primary tracking-tighter mb-6 block">
              NextCart
            </Link>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Curating exceptional objects for the modern lifestyle. Quality over quantity, always.
            </p>
            <div className="flex gap-4">
             {/* icons */}
            </div>
          </div>
          
          <div>
            <h4 className="font-bold mb-6 text-sm uppercase tracking-widest">Shop</h4>
            <ul className="space-y-4 text-muted-foreground">
              <li><Link href="/products" className="hover:text-primary transition-colors">All Products</Link></li>
              <li><Link href="/products?category=furniture" className="hover:text-primary transition-colors">Furniture</Link></li>
              <li><Link href="/products?category=lighting" className="hover:text-primary transition-colors">Lighting</Link></li>
              <li><Link href="/products?category=accessories" className="hover:text-primary transition-colors">Accessories</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6 text-sm uppercase tracking-widest">Company</h4>
            <ul className="space-y-4 text-muted-foreground">
              <li><Link href="/about" className="hover:text-primary transition-colors">Our Story</Link></li>               
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6 text-sm uppercase tracking-widest">Support</h4>            
          </div>
        </div>
        
        <div className="pt-8 border-t border-border/50 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} NextCart Studio. All rights reserved.</p>
          <div className="flex gap-8">
            <span className="flex items-center gap-2">English (US)</span>
            <span className="flex items-center gap-2">USD ($)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
