"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  Phone,
  Building2,
  Loader2,
  X,
  RefreshCw,
  User,
} from "lucide-react";
import {
  B2B_BUSINESS_TYPES,
  BUSINESS_TYPE_LABELS,
  ORDER_STATUSES,
  ORDER_STATUS_META,
  type OrderStatus,
} from "@/lib/business-rules";
import { readApiJson } from "@/lib/api-client";

interface B2BOrderItem {
  id: string;
  product_name: string;
  pack_type: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

interface B2BOrder {
  id: string;
  order_reference: string;
  business_name: string;
  contact_person: string;
  phone_number: string;
  business_type: "restaurant" | "cafe" | "juice_shop" | "other";
  total_amount: number;
  status: OrderStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  b2b_order_items: B2BOrderItem[];
}

export function B2BOrdersPage() {
  const [orders, setOrders] = useState<B2BOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [businessTypeFilter, setBusinessTypeFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<B2BOrder | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const buildQueryString = useCallback(() => {
    const params = new URLSearchParams({ page: page.toString(), limit: "20" });
    if (search.trim()) params.set("search", search.trim());
    if (statusFilter) params.set("status", statusFilter);
    if (businessTypeFilter) params.set("businessType", businessTypeFilter);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    return params.toString();
  }, [search, statusFilter, businessTypeFilter, dateFrom, dateTo, page]);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/b2b-orders?${buildQueryString()}`);
      const data = await readApiJson<{
        data: B2BOrder[];
        pagination?: { total?: number; totalPages?: number };
        error?: string;
        details?: string;
      }>(response, "Failed to fetch B2B orders");
      setOrders(data.data || []);
      setTotal(data.pagination?.total || 0);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load B2B orders"
      );
    } finally {
      setLoading(false);
    }
  }, [buildQueryString]);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/b2b-orders?${buildQueryString()}`)
      .then((response) =>
        readApiJson<{
          data: B2BOrder[];
          pagination?: { total?: number; totalPages?: number };
          error?: string;
          details?: string;
        }>(response, "Failed to fetch B2B orders")
      )
      .then((data) => {
        if (active) {
          setOrders(data.data || []);
          setTotal(data.pagination?.total || 0);
          setTotalPages(data.pagination?.totalPages || 1);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load B2B orders"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [buildQueryString]);

  const handleStatusUpdate = async (orderId: string, newStatus: OrderStatus) => {
    setUpdatingId(orderId);
    setError("");
    try {
      const response = await fetch("/api/admin/b2b-orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: newStatus }),
      });
      await readApiJson<{ success?: boolean; error?: string; details?: string }>(
        response,
        "Failed to update status"
      );

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const formatCurrency = (amount: number) =>
    `₹${Number(amount).toLocaleString("en-IN")}`;
  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest-950">
            B2B Kitchen Orders
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Manage restaurant, cafe &amp; juice shop pack orders (₹50 Normal /
            ₹70 Mixed).
          </p>
        </div>
        <button
          type="button"
          onClick={() => void fetchOrders()}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-forest-900/15 bg-white px-4 py-2 text-xs font-semibold text-forest-900 hover:bg-cream-100 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-forest-900/10 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search ref, business, contact, phone..."
            className="w-full rounded-xl border border-forest-900/15 bg-cream-50 py-2.5 pl-10 pr-4 text-sm text-forest-950 placeholder:text-stone-500 focus:border-forest-800 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          aria-label="Filter by status"
          className="rounded-xl border border-forest-900/15 bg-cream-50 px-3 py-2.5 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
        >
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={businessTypeFilter}
          onChange={(e) => {
            setPage(1);
            setBusinessTypeFilter(e.target.value);
          }}
          aria-label="Filter by business type"
          className="rounded-xl border border-forest-900/15 bg-cream-50 px-3 py-2.5 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
        >
          <option value="">All Business Types</option>
          {B2B_BUSINESS_TYPES.map((t) => (
            <option key={t} value={t}>
              {BUSINESS_TYPE_LABELS[t]}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dateFrom}
          aria-label="From date"
          onChange={(e) => {
            setPage(1);
            setDateFrom(e.target.value);
          }}
          className="rounded-xl border border-forest-900/15 bg-cream-50 px-3 py-2.5 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
        />

        <input
          type="date"
          value={dateTo}
          aria-label="To date"
          onChange={(e) => {
            setPage(1);
            setDateTo(e.target.value);
          }}
          className="rounded-xl border border-forest-900/15 bg-cream-50 px-3 py-2.5 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
        />
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm text-rose-800">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void fetchOrders()}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-forest-900/10 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-forest-900/10 bg-cream-50 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                <th className="px-5 py-3.5">Ref</th>
                <th className="px-5 py-3.5">Business &amp; Contact</th>
                <th className="px-5 py-3.5">Items</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Submitted</th>
                <th className="px-5 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-900/10">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-stone-600">
                      <Loader2 className="h-5 w-5 animate-spin text-forest-900" />
                      <span>Loading B2B orders...</span>
                    </div>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-stone-500">
                    No B2B orders match your filters.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-cream-50/50">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-forest-950">
                      {order.order_reference}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-forest-950">
                        {order.business_name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="h-3 w-3" />
                          {BUSINESS_TYPE_LABELS[order.business_type]}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {order.contact_person}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {order.phone_number}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {order.b2b_order_items?.map((item) => (
                          <span
                            key={item.id}
                            className="rounded-full bg-cream-100 px-2.5 py-0.5 text-xs text-forest-900"
                          >
                            {item.product_name} ({item.pack_type}) × {item.quantity}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-4 font-semibold text-forest-950">
                      {formatCurrency(order.total_amount)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <select
                          value={order.status}
                          disabled={updatingId === order.id}
                          onChange={(e) =>
                            void handleStatusUpdate(
                              order.id,
                              e.target.value as OrderStatus
                            )
                          }
                          aria-label={`Status for ${order.order_reference}`}
                          className={`rounded-full px-3 py-1 text-xs font-semibold focus:outline-none ${
                            ORDER_STATUS_META[order.status]?.badgeClass || ""
                          }`}
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                        {updatingId === order.id && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-forest-800" />
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-stone-600">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="rounded-xl p-2 text-stone-500 hover:bg-cream-100 hover:text-forest-950"
                        aria-label="View B2B order details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-forest-900/10 px-6 py-4 text-xs text-stone-600">
            <span>
              Page {page} of {totalPages} ({total} B2B orders)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1 || loading}
                className="rounded-xl border border-forest-900/15 p-2 hover:bg-cream-100 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages || loading}
                className="rounded-xl border border-forest-900/15 p-2 hover:bg-cream-100 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/70 p-4 backdrop-blur-xs"
            onClick={() => setSelectedOrder(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="b2b-order-detail-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-forest-900/15 bg-cream-50 p-6 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close modal"
                className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-forest-900/15 bg-white text-forest-900 hover:bg-cream-100"
              >
                <X className="h-4 w-4" />
              </button>

              <h2
                id="b2b-order-detail-title"
                className="font-serif text-2xl font-semibold text-forest-950"
              >
                B2B Order {selectedOrder.order_reference}
              </h2>
              <p className="mt-1 text-xs text-stone-500">
                Submitted {formatDate(selectedOrder.created_at)}
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-forest-900/10 bg-white p-4 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Business Details
                  </p>
                  <p className="mt-2 font-semibold text-forest-950">
                    {selectedOrder.business_name}
                  </p>
                  <p className="mt-1 text-xs text-stone-600">
                    {BUSINESS_TYPE_LABELS[selectedOrder.business_type]} ·{" "}
                    {selectedOrder.contact_person}
                  </p>
                  <p className="mt-1 text-xs text-stone-600">
                    {selectedOrder.phone_number}
                  </p>
                  {selectedOrder.notes && (
                    <p className="mt-2 text-xs text-stone-600">
                      Notes: {selectedOrder.notes}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-forest-900/10 bg-white p-4 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Order Status
                  </p>
                  <div className="mt-2">
                    <select
                      value={selectedOrder.status}
                      disabled={updatingId === selectedOrder.id}
                      onChange={(e) =>
                        void handleStatusUpdate(
                          selectedOrder.id,
                          e.target.value as OrderStatus
                        )
                      }
                      className="w-full rounded-xl border border-forest-900/15 bg-cream-50 px-3 py-2 text-sm font-semibold text-forest-950"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="mt-3 text-xs text-stone-600">
                    Total:{" "}
                    <strong className="text-forest-950">
                      {formatCurrency(selectedOrder.total_amount)}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="mt-5 overflow-hidden rounded-2xl border border-forest-900/10 bg-white">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-forest-900/10 bg-cream-50 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                      <th className="px-4 py-3">Variety</th>
                      <th className="px-4 py-3">Pack</th>
                      <th className="px-4 py-3 text-right">Qty</th>
                      <th className="px-4 py-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-forest-900/10">
                    {selectedOrder.b2b_order_items?.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-3 font-medium text-forest-950">
                          {item.product_name}
                        </td>
                        <td className="px-4 py-3 text-stone-600">
                          {item.pack_type}
                        </td>
                        <td className="px-4 py-3 text-right">{item.quantity}</td>
                        <td className="px-4 py-3 text-right font-semibold text-forest-950">
                          {formatCurrency(item.subtotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
