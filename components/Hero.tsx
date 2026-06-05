"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden rounded-[2.5rem] bg-[#f5f5f0] dark:bg-[#1a1a1a]">
      <div className="absolute inset-0 z-0 opacity-40 dark:opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-[120px]" />
      </div>

      <div className="container relative z-10 px-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <span className="inline-block px-4 py-1.5 mb-6 text-xs font-bold tracking-[0.2em] uppercase bg-primary/10 text-primary rounded-full">
            Spring Collection 2026
          </span>
          <h1 className="text-6xl md:text-8xl font-bold mb-8 tracking-tighter text-foreground leading-[0.9]">
            Essence of <br />
            <span className="text-primary italic font-serif">Simplicity.</span>
          </h1>
          <p className="text-xl md:text-2xl mb-10 text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Curated objects that blend functionality with a refined aesthetic for the modern home.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="/products"
                className="bg-primary text-primary-foreground px-10 py-5 rounded-full font-bold text-lg flex items-center gap-2 shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all"
              >
                Explore Collection <ArrowRight className="w-5 h-5" />
              </Link>
            </motion.div>
            <Link
              href="/about"
              className="px-10 py-5 rounded-full font-bold text-lg text-foreground hover:bg-accent transition-all"
            >
              Our Story
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
