"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  BarChart2,
  Building2,
  MessageSquareText,
  LogOut,
  Menu,
  X,
  Sprout,
  ExternalLink,
  Loader2,
} from "lucide-react";

const navigation = [
  { name: "Overview", href: "/admin/overview", icon: LayoutDashboard },
  { name: "Customer Orders", href: "/admin/orders", icon: ShoppingBag },
  { name: "B2B Orders", href: "/admin/b2b-orders", icon: Building2 },
  { name: "Wholesale Enquiries", href: "/admin/enquiries", icon: MessageSquareText },
  { name: "Products", href: "/admin/products", icon: Package },
  { name: "Inventory", href: "/admin/inventory", icon: BarChart2 },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const renderSidebarBody = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col bg-forest-950 text-cream-50">
      <div className="flex h-20 items-center justify-between border-b border-cream-50/10 px-5">
        <Link
          href="/admin/overview"
          onClick={onNavigate}
          className="flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-900 text-lime-300">
            <Sprout className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-serif text-lg font-semibold leading-tight text-cream-50">
              Aarohan
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-lime-300">
              Admin Console
            </span>
          </div>
        </Link>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-cream-200 hover:bg-forest-900 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {navigation.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-forest-800 text-lime-300 shadow-xs"
                  : "text-cream-200/80 hover:bg-forest-900/70 hover:text-cream-50"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-cream-50/10 p-3">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-cream-200/80 transition-colors hover:bg-forest-900/70 hover:text-cream-50"
        >
          <ExternalLink className="h-4 w-4" />
          <span>View Storefront</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-200/90 transition-colors hover:bg-rose-950/50 hover:text-rose-100 disabled:opacity-50"
        >
          {loggingOut ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogOut className="h-4 w-4" />
          )}
          <span>{loggingOut ? "Signing Out..." : "Sign Out"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream-50">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-64 lg:flex-col">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-forest-950/60 backdrop-blur-xs lg:hidden"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -272 }}
              animate={{ x: 0 }}
              exit={{ x: -272 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="fixed inset-y-0 left-0 z-50 w-64 shadow-2xl lg:hidden"
            >
              {renderSidebarBody(() => setMobileSidebarOpen(false))}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-forest-900/10 bg-cream-50/95 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-forest-900/15 bg-white text-forest-950 hover:bg-cream-100 lg:hidden"
                aria-label="Open sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              <span className="text-sm font-semibold text-forest-950 lg:hidden">
                Aarohan Admin
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs text-stone-600">
              <span className="hidden rounded-full border border-forest-900/10 bg-white px-3 py-1 font-medium text-forest-900 sm:inline-flex">
                Hub Pickup Operations
              </span>
              <Link
                href="/"
                className="inline-flex items-center gap-1 rounded-full border border-forest-900/15 bg-white px-3 py-1.5 font-medium text-forest-900 transition-colors hover:bg-cream-100"
              >
                <span>Storefront</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
