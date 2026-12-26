"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Minus,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  X,
  RefreshCw,
  Edit3,
  Check,
} from "lucide-react";
import { readApiJson } from "@/lib/api-client";

interface InventoryItem {
  id: string;
  name: string;
  price: number;
  is_available: boolean;
  stock_quantity: number;
  updated_at: string;
  stockStatus: "ok" | "low" | "out";
}

function getStockStatusBadge(status: InventoryItem["stockStatus"]) {
  switch (status) {
    case "ok":
      return {
        label: "In Stock",
        color: "bg-emerald-100 text-emerald-800",
        icon: CheckCircle2,
      };
    case "low":
      return {
        label: "Low Stock",
        color: "bg-amber-100 text-amber-800",
        icon: AlertTriangle,
      };
    case "out":
      return {
        label: "Out of Stock",
        color: "bg-rose-100 text-rose-800",
        icon: AlertTriangle,
      };
  }
}

export function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "ok" | "low" | "out">(
    "all"
  );
  const [availabilityFilter, setAvailabilityFilter] = useState<
    "all" | "available" | "unavailable"
  >("all");
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [editQty, setEditQty] = useState("0");

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/inventory");
      const data = await readApiJson<{ data: InventoryItem[]; error?: string; details?: string }>(
        response,
        "Failed to fetch inventory"
      );
      setInventory(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load inventory");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/inventory")
      .then((response) =>
        readApiJson<{ data: InventoryItem[]; error?: string; details?: string }>(
          response,
          "Failed to fetch inventory"
        )
      )
      .then((data) => {
        if (active) {
          setInventory(data.data || []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load inventory"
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

  const patchInventory = async (
    productId: string,
    operation: "add" | "subtract" | "set",
    quantity: number
  ) => {
    setUpdatingId(productId);
    setError("");
    try {
      const response = await fetch("/api/admin/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity, operation }),
      });
      await readApiJson<{ success?: boolean; error?: string; details?: string }>(
        response,
        "Failed to update inventory"
      );
      await fetchInventory();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update inventory"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveModalQty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    const parsed = parseInt(editQty, 10);
    if (isNaN(parsed) || parsed < 0) {
      setError("Please enter a valid non-negative stock quantity.");
      return;
    }
    await patchInventory(editingItem.id, "set", parsed);
    setEditingItem(null);
  };

  const filteredInventory = inventory.filter((item) => {
    if (statusFilter !== "all" && item.stockStatus !== statusFilter) return false;
    if (availabilityFilter === "available" && !item.is_available) return false;
    if (availabilityFilter === "unavailable" && item.is_available) return false;
    return true;
  });

  const stats = {
    total: inventory.length,
    inStock: inventory.filter((i) => i.stockStatus === "ok").length,
    lowStock: inventory.filter((i) => i.stockStatus === "low").length,
    outOfStock: inventory.filter((i) => i.stockStatus === "out").length,
    totalValue: inventory.reduce((sum, i) => sum + i.price * i.stock_quantity, 0),
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest-950">
            Inventory Management
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Track harvested tray stock levels and adjust pack quantities.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void fetchInventory()}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-forest-900/15 bg-white px-4 py-2 text-xs font-semibold text-forest-900 hover:bg-cream-100 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-forest-900/10 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Varieties
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold text-forest-950">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            In Stock
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold text-emerald-800">
            {stats.inStock}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Low Stock
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold text-amber-800">
            {stats.lowStock}
          </p>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">
            Out of Stock
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold text-rose-800">
            {stats.outOfStock}
          </p>
        </div>
        <div className="rounded-2xl border border-forest-900/15 bg-forest-900 p-5 text-cream-50">
          <p className="text-xs font-semibold uppercase tracking-wider text-lime-300">
            Stock Value
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold">
            ₹{stats.totalValue.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-forest-900/10 bg-white p-4">
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "all" | "ok" | "low" | "out")
          }
          aria-label="Filter by stock status"
          className="rounded-xl border border-forest-900/15 bg-cream-50 px-3.5 py-2 text-sm text-forest-950 focus:outline-none"
        >
          <option value="all">All Stock Levels</option>
          <option value="ok">In Stock (&gt;10)</option>
          <option value="low">Low Stock (1–10)</option>
          <option value="out">Out of Stock (0)</option>
        </select>

        <select
          value={availabilityFilter}
          onChange={(e) =>
            setAvailabilityFilter(
              e.target.value as "all" | "available" | "unavailable"
            )
          }
          aria-label="Filter by availability"
          className="rounded-xl border border-forest-900/15 bg-cream-50 px-3.5 py-2 text-sm text-forest-950 focus:outline-none"
        >
          <option value="all">All Availability</option>
          <option value="available">Available</option>
          <option value="unavailable">Unavailable</option>
        </select>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm text-rose-800">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-forest-900/10 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-forest-900/10 bg-cream-50 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                <th className="px-5 py-3.5">Variety</th>
                <th className="px-5 py-3.5">Base Price</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-center">Stock Qty</th>
                <th className="px-5 py-3.5 text-right">Stock Value</th>
                <th className="px-5 py-3.5 text-right">Set Exact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-900/10">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-stone-600">
                      <Loader2 className="h-5 w-5 animate-spin text-forest-900" />
                      <span>Loading inventory...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-stone-500">
                    No inventory items match your filters.
                  </td>
                </tr>
              ) : (
                filteredInventory.map((item) => {
                  const statusConfig = getStockStatusBadge(item.stockStatus);
                  const StatusIcon = statusConfig.icon;
                  return (
                    <tr key={item.id} className="hover:bg-cream-50/50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-forest-950">
                          {item.name}
                        </p>
                        <span
                          className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            item.is_available
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-stone-100 text-stone-700"
                          }`}
                        >
                          {item.is_available ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-medium text-forest-950">
                        ₹{Number(item.price).toLocaleString("en-IN")}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${statusConfig.color}`}
                        >
                          <StatusIcon className="h-3.5 w-3.5" />
                          {statusConfig.label}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void patchInventory(item.id, "subtract", 1)
                            }
                            disabled={
                              updatingId === item.id || item.stock_quantity <= 0
                            }
                            aria-label={`Decrease stock for ${item.name}`}
                            className="rounded-xl border border-forest-900/15 p-2 text-forest-800 hover:bg-cream-100 disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[36px] text-center font-mono text-base font-semibold text-forest-950">
                            {item.stock_quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => void patchInventory(item.id, "add", 1)}
                            disabled={updatingId === item.id}
                            aria-label={`Increase stock for ${item.name}`}
                            className="rounded-xl border border-forest-900/15 p-2 text-forest-800 hover:bg-cream-100 disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right font-semibold text-forest-950">
                        ₹
                        {(item.price * item.stock_quantity).toLocaleString(
                          "en-IN"
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItem(item);
                            setEditQty(String(item.stock_quantity));
                          }}
                          disabled={updatingId === item.id}
                          className="inline-flex items-center gap-1 rounded-xl border border-forest-900/15 px-3 py-1.5 text-xs font-semibold text-forest-900 hover:bg-cream-100 disabled:opacity-50"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Set</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Set Exact Quantity Modal (Replaces window.prompt) */}
      <AnimatePresence>
        {editingItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/70 p-4 backdrop-blur-xs"
            onClick={() => setEditingItem(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="set-stock-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm rounded-3xl border border-forest-900/15 bg-cream-50 p-6 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                aria-label="Close modal"
                className="absolute right-4 top-4 rounded-full border border-forest-900/15 bg-white p-2 text-forest-900 hover:bg-cream-100"
              >
                <X className="h-4 w-4" />
              </button>

              <h2
                id="set-stock-title"
                className="font-serif text-2xl font-semibold text-forest-950"
              >
                Set Stock: {editingItem.name}
              </h2>
              <form onSubmit={handleSaveModalQty} className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="exact-stock-input"
                    className="block text-xs font-semibold uppercase tracking-wider text-forest-900"
                  >
                    Available Packs
                  </label>
                  <input
                    id="exact-stock-input"
                    type="number"
                    min="0"
                    max="100000"
                    required
                    value={editQty}
                    onChange={(e) => setEditQty(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingItem(null)}
                    className="rounded-xl border border-forest-900/15 bg-white px-4 py-2 text-xs font-semibold text-forest-900 hover:bg-cream-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updatingId === editingItem.id}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-forest-900 px-4 py-2 text-xs font-semibold text-cream-50 hover:bg-forest-800 disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Save Stock</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
