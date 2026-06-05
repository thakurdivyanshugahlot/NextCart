"use client";

import { motion } from "framer-motion";
import { Truck, ShieldCheck, Headphones } from "lucide-react";

const benefits = [
  { 
    title: "Global Delivery", 
    desc: "Carefully packaged and shipped from our studio to your doorstep, worldwide.", 
    icon: Truck 
  },
  { 
    title: "Refined Quality", 
    desc: "Every piece is hand-selected and inspected for the highest standards of craft.", 
    icon: ShieldCheck 
  },
  { 
    title: "Personal Support", 
    desc: "Our team is dedicated to providing a seamless experience from start to finish.", 
    icon: Headphones 
  },
];

export default function Benefits() {
  return (
    <section className="container mx-auto px-4 py-20 border-t border-border/50">
      <div className="grid md:grid-cols-3 gap-12">
        {benefits.map((benefit, idx) => (
          <motion.div 
            key={benefit.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
            className="group"
          >
            <div className="mb-6 p-4 rounded-2xl bg-secondary w-fit group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500">
              <benefit.icon className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3 tracking-tight">{benefit.title}</h3>
            <p className="text-muted-foreground leading-relaxed">{benefit.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
