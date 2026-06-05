"use client";

import { motion } from "framer-motion";

export default function Newsletter() {
  return (
    <section className="container mx-auto px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="bg-foreground text-background rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[100px]" />
        <h2 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">Join the Studio</h2>
        <p className="text-background/60 text-lg mb-10 max-w-xl mx-auto">
          Subscribe to receive updates on new collections, studio notes, and exclusive offers.
        </p>
        <form className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto" onSubmit={(e) => e.preventDefault()}>
          <input 
            type="email" 
            placeholder="Your email address" 
            className="flex-grow px-8 py-5 rounded-full bg-white/10 border border-white/20 focus:outline-none focus:border-primary transition-colors text-background"
          />
          <button className="bg-primary text-primary-foreground px-10 py-5 rounded-full font-bold whitespace-nowrap hover:opacity-90 transition-opacity">
            Subscribe
          </button>
        </form>
      </motion.div>
    </section>
  );
}
