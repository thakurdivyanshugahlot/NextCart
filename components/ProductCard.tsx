"use client";

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, ShoppingBag } from 'lucide-react';

interface ProductCardProps {
  product: {
    id: string;
    title: string;
    price: number;
    image: string | null;
    category: string | null;
    slug: string;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <Link href={`/products/${product.id}`} className="group block">
        <div className="bg-card rounded-2xl overflow-hidden border border-border/40 shadow-sm group-hover:shadow-xl group-hover:shadow-primary/5 transition-all duration-500">
          <div className="relative aspect-[4/5] bg-muted overflow-hidden">
            {product.image ? (
              <Image
                src={product.image}
                alt={product.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                <ShoppingBag className="w-8 h-8 opacity-20" />
              </div>
            )}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-500" />
            
            {/* Quick View Overlay */}
            <div className="absolute bottom-4 left-4 right-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
              <div className="bg-white/90 dark:bg-black/90 backdrop-blur-sm text-foreground text-xs font-bold py-2.5 rounded-xl text-center shadow-lg flex items-center justify-center gap-2">
                View Details <ArrowRight className="w-3 h-3" />
              </div>
            </div>
          </div>
          
          <div className="p-5">
            <div className="text-[10px] tracking-[0.1em] text-primary font-bold uppercase mb-2 opacity-80">
              {product.category || 'Collection'}
            </div>
            <h3 className="font-semibold text-foreground line-clamp-1 mb-3 text-lg group-hover:text-primary transition-colors">
              {product.title}
            </h3>
            <div className="flex items-center justify-between border-t border-border/40 pt-4 mt-1">
              <span className="text-xl font-bold text-foreground">
                ${(product.price / 100).toFixed(2)}
              </span>
              <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
