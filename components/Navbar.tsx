"use client";

import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, User, LogOut, ChevronDown, Menu, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string; role?: string; profileIcon?: string } | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setIsLoggedIn(true);
      setUser(JSON.parse(savedUser));
    } else {
      setIsLoggedIn(false);
      setUser(null);
    }
    setShowDropdown(false); 
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth", {
        method: "POST",
        body: JSON.stringify({ action: "logout" }),
      });
      
      localStorage.removeItem("user");
      setIsLoggedIn(false);
      setUser(null);
      setShowDropdown(false);
      
      router.push("/");
      router.refresh();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <nav className="sticky top-0 z-50 glass transition-all duration-300">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold text-primary tracking-tight hover:opacity-80 transition-opacity">
          NextCart
        </Link>
        
        <div className="hidden md:flex items-center gap-8">
          <div className="flex gap-8 font-medium text-muted-foreground">
            <Link href="/products" className="hover:text-primary transition-colors flex items-center gap-1.5 group">
              Products
              <span className="w-1.5 h-1.5 rounded-full bg-primary scale-0 group-hover:scale-100 transition-transform duration-200" />
            </Link>
            <Link href="/cart" className="hover:text-primary transition-colors flex items-center gap-1.5 group">
              Cart
              <span className="w-1.5 h-1.5 rounded-full bg-primary scale-0 group-hover:scale-100 transition-transform duration-200" />
            </Link>
            {user?.role === "admin" && (
              <Link href="/admin" className="hover:text-primary transition-colors flex items-center gap-1.5 group">
                Admin
                <span className="w-1.5 h-1.5 rounded-full bg-primary scale-0 group-hover:scale-100 transition-transform duration-200" />
              </Link>
            )}
          </div>

          <div className="flex items-center gap-4 pl-4 border-l border-border/50">
            <ThemeToggle />
            {isLoggedIn ? (
              <div className="relative" ref={dropdownRef}>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-2.5 p-1 px-2 hover:bg-accent rounded-full transition-colors outline-none border border-transparent hover:border-border/50"
                >
                  {user?.profileIcon ? (
                    <img
                      src={user.profileIcon}
                      alt="Profile"
                      className="h-7 w-7 rounded-full object-cover border border-border"
                    />
                  ) : (
                    <div className="h-7 w-7 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                      {user?.name?.[0]?.toUpperCase() || "U"}
                    </div>
                  )}
                  <span className="text-sm font-medium text-foreground">
                    {user?.name || "User"}
                  </span>
                  <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-300 ${showDropdown ? "rotate-180" : ""}`} />
                </motion.button>

                <AnimatePresence>
                  {showDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="absolute right-0 mt-3 w-56 bg-card border border-border rounded-xl shadow-2xl py-2 z-50 overflow-hidden"
                    >
                      <div className="px-4 py-2 mb-1">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Account</p>
                        <p className="text-sm font-semibold truncate mt-0.5">{user?.email}</p>
                      </div>
                      <div className="h-px bg-border mx-2" />
                      <Link
                        href="/profile"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-accent transition-colors"
                        onClick={() => setShowDropdown(false)}
                      >
                        <User className="h-4 w-4" /> My Profile
                      </Link>
                      <Link
                        href="/orders"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-accent transition-colors"
                        onClick={() => setShowDropdown(false)}
                      >
                        <ShoppingCart className="h-4 w-4" /> Orders
                      </Link>
                      <div className="h-px bg-border mx-2 my-1" />
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                      >
                        <LogOut className="h-4 w-4" /> Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="px-4 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
                >
                  Sign in
                </Link>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link
                    href="/register"
                    className="px-5 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-full hover:opacity-95 transition-all shadow-md shadow-primary/20"
                  >
                    Get Started
                  </Link>
                </motion.div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile menu button */}
        <div className="md:hidden flex items-center gap-4">
          <ThemeToggle />
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-muted-foreground hover:text-foreground"
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-card border-t border-border overflow-hidden"
          >
            <div className="flex flex-col p-4 gap-4">
              <Link href="/products" className="text-lg font-medium py-2">Products</Link>
              <Link href="/cart" className="text-lg font-medium py-2">Cart</Link>
              {user?.role === "admin" && (
                <Link href="/admin" className="text-lg font-medium py-2">Admin</Link>
              )}
              <div className="h-px bg-border my-2" />
              {isLoggedIn ? (
                <>
                  <Link href="/profile" className="text-lg font-medium py-2">Profile</Link>
                  <Link href="/orders" className="text-lg font-medium py-2">Orders</Link>
                  <button onClick={handleLogout} className="text-lg font-medium py-2 text-red-500 text-left">Logout</button>
                </>
              ) : (
                <div className="flex flex-col gap-3">
                  <Link href="/login" className="text-center py-3 rounded-xl border border-border">Sign in</Link>
                  <Link href="/register" className="text-center py-3 rounded-xl bg-primary text-primary-foreground">Sign up</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
