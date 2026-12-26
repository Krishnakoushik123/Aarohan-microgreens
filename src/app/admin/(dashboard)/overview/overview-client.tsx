"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ShoppingBag,
  IndianRupee,
  Package,
  AlertTriangle,
  ArrowUpRight,
  Clock,
  Building2,
  PackageCheck,
  MessageSquareText,
} from "lucide-react";
import { ORDER_STATUS_META, type OrderStatus } from "@/lib/business-rules";
import { readApiJson } from "@/lib/api-client";

interface StatsData {
  orders: {
    total: number;
    pending: number;
    contacted: number;
    confirmed: number;
    completed: number;
    totalSales: number;
    recent: Array<{
      id: string;
      order_reference: string;
      customer_name: string;
      total_amount: number;
      status: OrderStatus;
      created_at: string;
    }>;
  };
  b2b: {
    total: number;
    pending: number;
    totalSales: number;
    recent: Array<{
      id: string;
      order_reference: string;
      business_name: string;
      total_amount: number;
      status: OrderStatus;
      created_at: string;
    }>;
  };
  enquiries: {
    total: number;
    pending: number;
  };
  products: {
    total: number;
    active: number;
    lowStock: number;
    outOfStock: number;
  };
}

export function DashboardOverview() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/stats");
      const data = await readApiJson<{ data: StatsData; error?: string; details?: string }>(
        response,
        "Failed to fetch stats"
      );
      setStats(data.data);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load dashboard overview"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/stats")
      .then((response) =>
        readApiJson<{ data: StatsData; error?: string; details?: string }>(
          response,
          "Failed to fetch stats"
        )
      )
      .then((data) => {
        if (active) {
          setStats(data.data);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load dashboard overview"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchStats = () => {
    setLoading(true);
    void loadStats();
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-forest-900 border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="text-sm font-medium text-rose-800">{error}</p>
        <button
          type="button"
          onClick={fetchStats}
          className="mt-4 rounded-full bg-forest-900 px-5 py-2 text-xs font-semibold text-cream-50 hover:bg-forest-800"
        >
          Retry
        </button>
      </div>
    );
  }

  const combinedRevenue =
    (stats?.orders.totalSales || 0) + (stats?.b2b.totalSales || 0);

  const statCards = [
    {
      title: "Customer Orders",
      value: stats?.orders.total || 0,
      sub: `${stats?.orders.pending || 0} pending`,
      icon: ShoppingBag,
      color: "bg-forest-900 text-lime-300",
      href: "/admin/orders",
    },
    {
      title: "B2B Orders",
      value: stats?.b2b.total || 0,
      sub: `${stats?.b2b.pending || 0} pending`,
      icon: Building2,
      color: "bg-forest-800 text-lime-300",
      href: "/admin/b2b-orders",
    },
    {
      title: "Wholesale Enquiries",
      value: stats?.enquiries.total || 0,
      sub: `${stats?.enquiries.pending || 0} awaiting review`,
      icon: MessageSquareText,
      color: "bg-leaf-600 text-cream-50",
      href: "/admin/enquiries",
    },
    {
      title: "Confirmed Revenue",
      value: `₹${combinedRevenue.toLocaleString("en-IN")}`,
      sub: "Confirmed & completed",
      icon: IndianRupee,
      color: "bg-emerald-700 text-cream-50",
      href: "/admin/orders",
    },
    {
      title: "Pending Callbacks",
      value: (stats?.orders.pending || 0) + (stats?.b2b.pending || 0),
      sub: "24h response target",
      icon: Clock,
      color: "bg-amber-600 text-amber-50",
      href: "/admin/orders?status=Pending",
    },
    {
      title: "Completed Orders",
      value: stats?.orders.completed || 0,
      sub: "Customer pickups done",
      icon: PackageCheck,
      color: "bg-sky-700 text-sky-50",
      href: "/admin/orders?status=Completed",
    },
    {
      title: "Active Varieties",
      value: stats?.products.active || 0,
      sub: `${stats?.products.total || 0} total listed`,
      icon: Package,
      color: "bg-forest-700 text-cream-50",
      href: "/admin/products",
    },
    {
      title: "Low / Out of Stock",
      value:
        (stats?.products.lowStock || 0) + (stats?.products.outOfStock || 0),
      sub: `${stats?.products.outOfStock || 0} out of stock`,
      icon: AlertTriangle,
      color: "bg-rose-600 text-rose-50",
      href: "/admin/inventory",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-forest-950">
          Operations Overview
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Monitor customer orders, B2B requests, wholesale enquiries, and stock
          health.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.04 }}
          >
            <Link
              href={stat.href}
              className="group block rounded-2xl border border-forest-900/10 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-leaf-500/40 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    {stat.title}
                  </p>
                  <p className="mt-2 font-serif text-3xl font-semibold text-forest-950">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-stone-500">{stat.sub}</p>
                </div>
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <stat.icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-forest-700 group-hover:text-forest-950">
                <span>Open view</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Recent Orders Tables */}
      <div className="grid gap-6 xl:grid-cols-2">
        {/* Recent Customer Orders */}
        <div className="overflow-hidden rounded-2xl border border-forest-900/10 bg-white">
          <div className="flex items-center justify-between border-b border-forest-900/10 px-6 py-4">
            <div>
              <h2 className="font-serif text-xl font-semibold text-forest-950">
                Recent Customer Orders
              </h2>
              <p className="text-xs text-stone-500">Latest 5 individual requests</p>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:text-forest-950"
            >
              <span>View all</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-forest-900/10 bg-cream-50 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  <th className="px-5 py-3">Ref</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-900/10">
                {!stats?.orders.recent?.length ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-10 text-center text-stone-500"
                    >
                      No customer orders yet.
                    </td>
                  </tr>
                ) : (
                  stats.orders.recent.map((order) => (
                    <tr key={order.id} className="hover:bg-cream-50/60">
                      <td className="px-5 py-3 font-mono text-xs font-semibold text-forest-950">
                        {order.order_reference}
                      </td>
                      <td className="px-5 py-3 font-medium text-forest-950">
                        {order.customer_name}
                      </td>
                      <td className="px-5 py-3 font-semibold text-forest-950">
                        ₹{Number(order.total_amount).toLocaleString("en-IN")}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            ORDER_STATUS_META[order.status]?.badgeClass ||
                            "bg-stone-100 text-stone-700"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent B2B Orders */}
        <div className="overflow-hidden rounded-2xl border border-forest-900/10 bg-white">
          <div className="flex items-center justify-between border-b border-forest-900/10 px-6 py-4">
            <div>
              <h2 className="font-serif text-xl font-semibold text-forest-950">
                Recent B2B Orders
              </h2>
              <p className="text-xs text-stone-500">
                Latest 5 restaurant, cafe &amp; juice shop requests
              </p>
            </div>
            <Link
              href="/admin/b2b-orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:text-forest-950"
            >
              <span>View all</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-forest-900/10 bg-cream-50 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  <th className="px-5 py-3">Ref</th>
                  <th className="px-5 py-3">Business</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-900/10">
                {!stats?.b2b.recent?.length ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-10 text-center text-stone-500"
                    >
                      No B2B orders yet.
                    </td>
                  </tr>
                ) : (
                  stats.b2b.recent.map((order) => (
                    <tr key={order.id} className="hover:bg-cream-50/60">
                      <td className="px-5 py-3 font-mono text-xs font-semibold text-forest-950">
                        {order.order_reference}
                      </td>
                      <td className="px-5 py-3 font-medium text-forest-950">
                        {order.business_name}
                      </td>
                      <td className="px-5 py-3 font-semibold text-forest-950">
                        ₹{Number(order.total_amount).toLocaleString("en-IN")}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            ORDER_STATUS_META[order.status]?.badgeClass ||
                            "bg-stone-100 text-stone-700"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
