"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  Phone,
  Mail,
  Building2,
  Loader2,
  X,
  RefreshCw,
} from "lucide-react";
import {
  BUSINESS_TYPE_LABELS,
  ORDER_STATUSES,
  ORDER_STATUS_META,
  WHOLESALE_BUSINESS_TYPES,
  type OrderStatus,
  type WholesaleBusinessType,
} from "@/lib/business-rules";
import { readApiJson } from "@/lib/api-client";

interface WholesaleEnquiry {
  id: string;
  enquiry_reference: string;
  business_name: string;
  contact_person: string;
  phone_number: string;
  email: string | null;
  business_type: WholesaleBusinessType;
  estimated_weekly_packs: number | null;
  preferred_varieties: string[];
  message: string | null;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
}

export function EnquiriesClient() {
  const [enquiries, setEnquiries] = useState<WholesaleEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [businessTypeFilter, setBusinessTypeFilter] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [selected, setSelected] = useState<WholesaleEnquiry | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const buildQueryString = useCallback(() => {
    const params = new URLSearchParams({ page: page.toString(), limit: "20" });
    if (search.trim()) params.set("search", search.trim());
    if (statusFilter) params.set("status", statusFilter);
    if (businessTypeFilter) params.set("businessType", businessTypeFilter);
    return params.toString();
  }, [search, statusFilter, businessTypeFilter, page]);

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/enquiries?${buildQueryString()}`);
      const data = await readApiJson<{
        data: WholesaleEnquiry[];
        pagination?: { total?: number; totalPages?: number };
        error?: string;
        details?: string;
      }>(response, "Failed to fetch wholesale enquiries");
      setEnquiries(data.data || []);
      setTotal(data.pagination?.total || 0);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load wholesale enquiries"
      );
    } finally {
      setLoading(false);
    }
  }, [buildQueryString]);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/enquiries?${buildQueryString()}`)
      .then((response) =>
        readApiJson<{
          data: WholesaleEnquiry[];
          pagination?: { total?: number; totalPages?: number };
          error?: string;
          details?: string;
        }>(response, "Failed to fetch wholesale enquiries")
      )
      .then((data) => {
        if (active) {
          setEnquiries(data.data || []);
          setTotal(data.pagination?.total || 0);
          setTotalPages(data.pagination?.totalPages || 1);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load wholesale enquiries"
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

  const handleStatusUpdate = async (
    enquiryId: string,
    newStatus: OrderStatus
  ) => {
    setUpdatingId(enquiryId);
    setError("");
    try {
      const response = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enquiryId, status: newStatus }),
      });
      await readApiJson<{ success?: boolean; error?: string; details?: string }>(
        response,
        "Failed to update status"
      );

      setEnquiries((prev) =>
        prev.map((e) =>
          e.id === enquiryId ? { ...e, status: newStatus } : e
        )
      );
      if (selected?.id === enquiryId) {
        setSelected((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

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
            Wholesale Enquiries
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Track recurring partner leads, cafes, and selling-hub applications.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void fetchEnquiries()}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-forest-900/15 bg-white px-4 py-2 text-xs font-semibold text-forest-900 hover:bg-cream-100 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-forest-900/10 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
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
          aria-label="Filter by business category"
          className="rounded-xl border border-forest-900/15 bg-cream-50 px-3 py-2.5 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
        >
          <option value="">All Categories</option>
          {WHOLESALE_BUSINESS_TYPES.map((t) => (
            <option key={t} value={t}>
              {BUSINESS_TYPE_LABELS[t]}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm text-rose-800">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void fetchEnquiries()}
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
                <th className="px-5 py-3.5">Weekly Packs</th>
                <th className="px-5 py-3.5">Varieties</th>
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
                      <span>Loading wholesale enquiries...</span>
                    </div>
                  </td>
                </tr>
              ) : enquiries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-stone-500">
                    No wholesale enquiries found.
                  </td>
                </tr>
              ) : (
                enquiries.map((item) => (
                  <tr key={item.id} className="hover:bg-cream-50/50">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-forest-950">
                      {item.enquiry_reference}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-forest-950">
                        {item.business_name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="h-3 w-3" />
                          {BUSINESS_TYPE_LABELS[item.business_type] ||
                            item.business_type}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {item.phone_number}
                        </span>
                        {item.email && (
                          <span className="inline-flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {item.email}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 font-semibold text-forest-950">
                      {item.estimated_weekly_packs
                        ? `${item.estimated_weekly_packs} / wk`
                        : "—"}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1">
                        {item.preferred_varieties?.length ? (
                          item.preferred_varieties.map((v) => (
                            <span
                              key={v}
                              className="rounded-full bg-cream-100 px-2 py-0.5 text-xs text-forest-900"
                            >
                              {v}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-stone-400">Any</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <select
                          value={item.status}
                          disabled={updatingId === item.id}
                          onChange={(e) =>
                            void handleStatusUpdate(
                              item.id,
                              e.target.value as OrderStatus
                            )
                          }
                          aria-label={`Status for ${item.enquiry_reference}`}
                          className={`rounded-full px-3 py-1 text-xs font-semibold focus:outline-none ${
                            ORDER_STATUS_META[item.status]?.badgeClass || ""
                          }`}
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                        {updatingId === item.id && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-forest-800" />
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-stone-600">
                      {formatDate(item.created_at)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelected(item)}
                        className="rounded-xl p-2 text-stone-500 hover:bg-cream-100 hover:text-forest-950"
                        aria-label="View enquiry details"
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
              Page {page} of {totalPages} ({total} enquiries)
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
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/70 p-4 backdrop-blur-xs"
            onClick={() => setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="enquiry-detail-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-forest-900/15 bg-cream-50 p-6 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close modal"
                className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-forest-900/15 bg-white text-forest-900 hover:bg-cream-100"
              >
                <X className="h-4 w-4" />
              </button>

              <h2
                id="enquiry-detail-title"
                className="font-serif text-2xl font-semibold text-forest-950"
              >
                Enquiry {selected.enquiry_reference}
              </h2>
              <p className="mt-1 text-xs text-stone-500">
                Submitted {formatDate(selected.created_at)}
              </p>

              <div className="mt-5 space-y-4 rounded-2xl border border-forest-900/10 bg-white p-5 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Business
                  </p>
                  <p className="mt-1 font-semibold text-forest-950">
                    {selected.business_name} (
                    {BUSINESS_TYPE_LABELS[selected.business_type] ||
                      selected.business_type}
                    )
                  </p>
                  <p className="mt-1 text-xs text-stone-600">
                    Contact: {selected.contact_person} · {selected.phone_number}
                    {selected.email ? ` · ${selected.email}` : ""}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Volume &amp; Varieties
                  </p>
                  <p className="mt-1 text-xs text-stone-700">
                    Estimated weekly packs:{" "}
                    <strong>
                      {selected.estimated_weekly_packs || "Not specified"}
                    </strong>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selected.preferred_varieties?.map((v) => (
                      <span
                        key={v}
                        className="rounded-full bg-cream-100 px-2.5 py-0.5 text-xs font-medium text-forest-900"
                      >
                        {v}
                      </span>
                    ))}
                  </div>
                </div>

                {selected.message && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Notes / Message
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-stone-700">
                      {selected.message}
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Update Status
                  </label>
                  <select
                    value={selected.status}
                    disabled={updatingId === selected.id}
                    onChange={(e) =>
                      void handleStatusUpdate(
                        selected.id,
                        e.target.value as OrderStatus
                      )
                    }
                    className="mt-1.5 w-full rounded-xl border border-forest-900/15 bg-cream-50 px-3 py-2 text-sm font-semibold text-forest-950"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
