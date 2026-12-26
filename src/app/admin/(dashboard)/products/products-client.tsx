"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Loader2,
  X,
  Check,
  Shield,
  AlertTriangle,
  Package,
  Sprout,
} from "lucide-react";
import { readApiJson } from "@/lib/api-client";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  health_benefits: string[];
  is_available: boolean;
  stock_quantity: number;
  is_premium?: boolean;
  individual_normal_price?: number;
  individual_mixed_price?: number;
  b2b_normal_price?: number;
  b2b_mixed_price?: number;
  individual_normal_weight_g?: number;
  individual_mixed_weight_g?: number;
  b2b_normal_weight_g?: number;
  b2b_mixed_weight_g?: number;
  created_at: string;
  updated_at: string;
}

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: 30,
    image_url: "",
    health_benefits: "",
    is_available: true,
    stock_quantity: 0,
    is_premium: false,
    individual_normal_price: 30,
    individual_mixed_price: 50,
    b2b_normal_price: 50,
    b2b_mixed_price: 70,
    individual_normal_weight_g: 20,
    individual_mixed_weight_g: 45,
    b2b_normal_weight_g: 45,
    b2b_mixed_weight_g: 70,
  });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/products");
      const data = await readApiJson<{ data: Product[]; error?: string; details?: string }>(
        response,
        "Failed to fetch products"
      );
      setProducts(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/products")
      .then((response) =>
        readApiJson<{ data: Product[]; error?: string; details?: string }>(
          response,
          "Failed to fetch products"
        )
      )
      .then((data) => {
        if (active) {
          setProducts(data.data || []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load products"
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

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description || "",
        price: product.price,
        image_url: product.image_url || "",
        health_benefits: (product.health_benefits || []).join(", "),
        is_available: product.is_available,
        stock_quantity: product.stock_quantity,
        is_premium: Boolean(product.is_premium),
        individual_normal_price: product.individual_normal_price ?? product.price ?? 30,
        individual_mixed_price: product.individual_mixed_price ?? 50,
        b2b_normal_price: product.b2b_normal_price ?? 50,
        b2b_mixed_price: product.b2b_mixed_price ?? 70,
        individual_normal_weight_g: product.individual_normal_weight_g ?? 20,
        individual_mixed_weight_g: product.individual_mixed_weight_g ?? 45,
        b2b_normal_weight_g: product.b2b_normal_weight_g ?? 45,
        b2b_mixed_weight_g: product.b2b_mixed_weight_g ?? 70,
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: "",
        description: "",
        price: 30,
        image_url: "",
        health_benefits: "",
        is_available: true,
        stock_quantity: 20,
        is_premium: false,
        individual_normal_price: 30,
        individual_mixed_price: 50,
        b2b_normal_price: 50,
        b2b_mixed_price: 70,
        individual_normal_weight_g: 20,
        individual_mixed_weight_g: 45,
        b2b_normal_weight_g: 45,
        b2b_mixed_weight_g: 70,
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        price: formData.individual_normal_price,
        image_url: formData.image_url.trim() || null,
        health_benefits: formData.health_benefits
          .split(",")
          .map((b) => b.trim())
          .filter(Boolean),
        is_available: formData.is_available,
        stock_quantity: formData.stock_quantity,
        is_premium: formData.is_premium,
        individual_normal_price: formData.individual_normal_price,
        individual_mixed_price: formData.individual_mixed_price,
        b2b_normal_price: formData.b2b_normal_price,
        b2b_mixed_price: formData.b2b_mixed_price,
        individual_normal_weight_g: formData.individual_normal_weight_g,
        individual_mixed_weight_g: formData.individual_mixed_weight_g,
        b2b_normal_weight_g: formData.b2b_normal_weight_g,
        b2b_mixed_weight_g: formData.b2b_mixed_weight_g,
      };

      const method = editingProduct ? "PUT" : "POST";
      const response = await fetch("/api/admin/products", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingProduct ? { id: editingProduct.id, ...payload } : payload
        ),
      });

      await readApiJson<{ success?: boolean; error?: string; details?: string }>(
        response,
        "Failed to save product"
      );

      await fetchProducts();
      handleCloseModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDelete) return;
    setDeletingId(confirmDelete.id);
    setError("");
    try {
      const response = await fetch(`/api/admin/products?id=${confirmDelete.id}`, {
        method: "DELETE",
      });
      await readApiJson<{ success?: boolean; error?: string; details?: string }>(
        response,
        "Failed to delete product"
      );
      setConfirmDelete(null);
      await fetchProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete product");
    } finally {
      setDeletingId(null);
    }
  };

  const getStockStatus = (product: Product) => {
    if (product.stock_quantity <= 0) {
      return {
        label: "Out of Stock",
        color: "bg-rose-100 text-rose-800",
        icon: AlertTriangle,
      };
    }
    if (product.stock_quantity <= 10) {
      return {
        label: "Low Stock",
        color: "bg-amber-100 text-amber-800",
        icon: AlertTriangle,
      };
    }
    return {
      label: "In Stock",
      color: "bg-emerald-100 text-emerald-800",
      icon: Check,
    };
  };

  const isRenderableImage = (url: string | null) =>
    Boolean(url && (url.startsWith("/") || url.startsWith("https://")));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest-950">
            Product Management
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Manage microgreens varieties, descriptions, pricing, and storefront
            availability.
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-semibold text-cream-50 transition-colors hover:bg-forest-800"
        >
          <Plus className="h-4 w-4" />
          <span>Add Variety</span>
        </button>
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

      <div className="overflow-hidden rounded-2xl border border-forest-900/10 bg-white">
        {loading ? (
          <div className="p-12 text-center">
            <Loader2 className="mx-auto mb-2 h-8 w-8 animate-spin text-forest-900" />
            <p className="text-sm text-stone-600">Loading products...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="mx-auto mb-4 h-12 w-12 text-stone-300" />
            <h3 className="font-serif text-xl font-medium text-forest-950">
              No varieties in database yet
            </h3>
            <p className="mt-1 text-sm text-stone-600">
              Run migration 004 in Supabase or add your first microgreens
              variety.
            </p>
            <button
              type="button"
              onClick={() => handleOpenModal()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-semibold text-cream-50 hover:bg-forest-800"
            >
              <Plus className="h-4 w-4" />
              <span>Add Variety</span>
            </button>
          </div>
        ) : (
          <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => {
              const stockStatus = getStockStatus(product);
              const StockIcon = stockStatus.icon;
              return (
                <div
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-forest-900/10 bg-white transition-all hover:border-leaf-500/35 hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-cream-100">
                    {isRenderableImage(product.image_url) ? (
                      <Image
                        src={product.image_url!}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 33vw, 25vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Sprout className="h-12 w-12 text-forest-900/20" />
                      </div>
                    )}

                    <div className="absolute right-3 top-3 flex items-center gap-1.5">
                      {product.is_premium && (
                        <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                          Premium
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          product.is_available
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-stone-100 text-stone-700"
                        }`}
                      >
                        <Shield className="h-3 w-3" />
                        {product.is_available ? "Active" : "Hidden"}
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${stockStatus.color}`}
                      >
                        <StockIcon className="h-3 w-3" />
                        {stockStatus.label} ({product.stock_quantity})
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-forest-950">
                        {product.name}
                      </h3>
                      {product.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-stone-600">
                          {product.description}
                        </p>
                      )}

                      {product.health_benefits?.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1">
                          {product.health_benefits.slice(0, 3).map((b) => (
                            <span
                              key={b}
                              className="rounded-full bg-cream-100 px-2 py-0.5 text-[10px] font-medium text-forest-900"
                            >
                              {b}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between border-t border-forest-900/10 pt-3">
                        <span className="font-serif text-xl font-semibold text-forest-950">
                          ₹{Number(product.price).toLocaleString("en-IN")}
                        </span>
                        <span className="text-xs text-stone-500">
                          Stock: {product.stock_quantity}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenModal(product)}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-forest-900/15 px-3 py-2 text-xs font-semibold text-forest-900 hover:bg-cream-100"
                        >
                          <Edit className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(product)}
                          disabled={deletingId === product.id}
                          aria-label={`Delete ${product.name}`}
                          className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/70 p-4 backdrop-blur-xs"
            onClick={handleCloseModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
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
                onClick={handleCloseModal}
                aria-label="Close modal"
                className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-forest-900/15 bg-white text-forest-900 hover:bg-cream-100"
              >
                <X className="h-4 w-4" />
              </button>

              <h2
                id="product-modal-title"
                className="mb-6 font-serif text-2xl font-semibold text-forest-950"
              >
                {editingProduct ? "Edit Variety" : "Add New Variety"}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="prod-name"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest-900"
                    >
                      Variety Name *
                    </label>
                    <input
                      id="prod-name"
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="e.g., Radish"
                      required
                      className="w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prod-price"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest-900"
                    >
                      Individual Single Pack Price (₹) *
                    </label>
                    <input
                      id="prod-price"
                      type="number"
                      value={formData.individual_normal_price}
                      onChange={(e) => {
                        const nextVal = parseFloat(e.target.value) || 0;
                        setFormData({
                          ...formData,
                          price: nextVal,
                          individual_normal_price: nextVal,
                        });
                      }}
                      min="0"
                      step="1"
                      required
                      className="w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-3 rounded-2xl border border-forest-900/10 bg-white p-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="prod-ind-mixed-price"
                      className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-forest-900"
                    >
                      Individual Mixed Price (₹)
                    </label>
                    <input
                      id="prod-ind-mixed-price"
                      type="number"
                      min="0"
                      step="1"
                      value={formData.individual_mixed_price}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          individual_mixed_price: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full rounded-xl border border-forest-900/15 bg-cream-50 px-3 py-2 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label
                        htmlFor="prod-ind-norm-g"
                        className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-stone-600"
                      >
                        Ind. Single (g)
                      </label>
                      <input
                        id="prod-ind-norm-g"
                        type="number"
                        min="1"
                        value={formData.individual_normal_weight_g}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            individual_normal_weight_g:
                              parseInt(e.target.value, 10) || 20,
                          })
                        }
                        className="w-full rounded-xl border border-forest-900/15 bg-cream-50 px-3 py-2 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="prod-ind-mix-g"
                        className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-stone-600"
                      >
                        Ind. Mixed (g)
                      </label>
                      <input
                        id="prod-ind-mix-g"
                        type="number"
                        min="1"
                        value={formData.individual_mixed_weight_g}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            individual_mixed_weight_g:
                              parseInt(e.target.value, 10) || 45,
                          })
                        }
                        className="w-full rounded-xl border border-forest-900/15 bg-cream-50 px-3 py-2 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="prod-b2b-norm-price"
                      className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-forest-900"
                    >
                      B2B Single Price (₹)
                    </label>
                    <input
                      id="prod-b2b-norm-price"
                      type="number"
                      min="0"
                      step="1"
                      value={formData.b2b_normal_price}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          b2b_normal_price: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full rounded-xl border border-forest-900/15 bg-cream-50 px-3 py-2 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prod-b2b-mixed-price"
                      className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-forest-900"
                    >
                      B2B Mixed Price (₹)
                    </label>
                    <input
                      id="prod-b2b-mixed-price"
                      type="number"
                      min="0"
                      step="1"
                      value={formData.b2b_mixed_price}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          b2b_mixed_price: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full rounded-xl border border-forest-900/15 bg-cream-50 px-3 py-2 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prod-b2b-norm-g"
                      className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-stone-600"
                    >
                      B2B Single (g)
                    </label>
                    <input
                      id="prod-b2b-norm-g"
                      type="number"
                      min="1"
                      value={formData.b2b_normal_weight_g}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          b2b_normal_weight_g:
                            parseInt(e.target.value, 10) || 45,
                        })
                      }
                      className="w-full rounded-xl border border-forest-900/15 bg-cream-50 px-3 py-2 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prod-b2b-mix-g"
                      className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-stone-600"
                    >
                      B2B Mixed (g)
                    </label>
                    <input
                      id="prod-b2b-mix-g"
                      type="number"
                      min="1"
                      value={formData.b2b_mixed_weight_g}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          b2b_mixed_weight_g:
                            parseInt(e.target.value, 10) || 70,
                        })
                      }
                      className="w-full rounded-xl border border-forest-900/15 bg-cream-50 px-3 py-2 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="prod-stock"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest-900"
                    >
                      Stock Quantity
                    </label>
                    <input
                      id="prod-stock"
                      type="number"
                      value={formData.stock_quantity}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          stock_quantity: parseInt(e.target.value, 10) || 0,
                        })
                      }
                      min="0"
                      className="w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prod-image"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest-900"
                    >
                      Image Path or URL
                    </label>
                    <input
                      id="prod-image"
                      type="text"
                      value={formData.image_url}
                      onChange={(e) =>
                        setFormData({ ...formData, image_url: e.target.value })
                      }
                      placeholder="/images/radish.jpg or https://..."
                      className="w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="prod-desc"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest-900"
                  >
                    Description
                  </label>
                  <textarea
                    id="prod-desc"
                    rows={3}
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Flavour profile, texture, and serving notes..."
                    className="w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-benefits"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest-900"
                  >
                    Key Nutrients (comma separated)
                  </label>
                  <input
                    id="prod-benefits"
                    type="text"
                    value={formData.health_benefits}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        health_benefits: e.target.value,
                      })
                    }
                    placeholder="Vitamin C, Vitamin B6, Folate"
                    className="w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 focus:border-forest-800 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-6 pt-1">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.is_available}
                      onChange={(e) =>
                        setFormData({ ...formData, is_available: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-forest-900/20 text-forest-900"
                    />
                    <span className="text-sm font-medium text-forest-950">
                      Available for customer &amp; B2B requests
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.is_premium}
                      onChange={(e) =>
                        setFormData({ ...formData, is_premium: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-forest-900/20 text-forest-900"
                    />
                    <span className="text-sm font-medium text-forest-950">
                      Premium variety
                    </span>
                  </label>
                </div>

                <div className="flex justify-end gap-3 border-t border-forest-900/10 pt-4">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="rounded-xl border border-forest-900/15 bg-white px-5 py-2.5 text-sm font-medium text-forest-900 hover:bg-cream-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex items-center gap-2 rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-semibold text-cream-50 hover:bg-forest-800 disabled:opacity-50"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <span>{editingProduct ? "Save Changes" : "Create"}</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal (Replaces window.confirm) */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/70 p-4 backdrop-blur-xs"
            onClick={() => setConfirmDelete(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-product-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl border border-forest-900/15 bg-cream-50 p-6 shadow-2xl"
            >
              <h2
                id="delete-product-title"
                className="font-serif text-2xl font-semibold text-forest-950"
              >
                Delete {confirmDelete.name}?
              </h2>
              <p className="mt-2 text-sm text-stone-600">
                This permanently removes the product entry from Supabase.
                Existing order records keep their snapshot names.
              </p>
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(null)}
                  className="rounded-xl border border-forest-900/15 bg-white px-4 py-2 text-xs font-semibold text-forest-900 hover:bg-cream-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleDeleteConfirmed()}
                  disabled={deletingId === confirmDelete.id}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  {deletingId === confirmDelete.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  <span>Delete</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
