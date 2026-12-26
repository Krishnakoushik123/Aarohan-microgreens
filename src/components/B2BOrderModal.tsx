"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Building2,
  CheckCircle2,
  Info,
  Loader2,
  Sprout,
  X,
} from "lucide-react";
import {
  B2B_BUSINESS_TYPES,
  B2B_PACK_OPTIONS,
  B2B_PACK_PRICES,
  B2B_PACK_WEIGHTS_G,
  BUSINESS_TYPE_LABELS,
  ORDER_SUCCESS_MESSAGE,
  resolvePackPricing,
  type B2BBusinessType,
  type PackType,
  type VarietyPricingRecord,
} from "@/lib/business-rules";
import {
  OrderPackSelector,
  type PackOption,
  type SelectedOrderItem,
} from "@/components/OrderPackSelector";

interface B2BOrderModalProps {
  isOpen: boolean;
  initialVariety?: string;
  onClose: () => void;
}

function makeIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `b2b-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function B2BOrderModalContent({
  initialVariety,
  onClose,
}: Omit<B2BOrderModalProps, "isOpen">) {
  const [businessName, setBusinessName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [businessType, setBusinessType] =
    useState<B2BBusinessType>("restaurant");
  const [items, setItems] = useState<SelectedOrderItem[]>(() =>
    initialVariety
      ? [{ varietyName: initialVariety, packType: "normal", quantity: 1 }]
      : []
  );
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orderReference, setOrderReference] = useState("");
  const [idempotencyKey] = useState<string>(makeIdempotencyKey);
  const [liveVarieties, setLiveVarieties] = useState<
    Array<VarietyPricingRecord & { id: string; name: string; is_premium?: boolean }>
  >([]);

  useEffect(() => {
    let active = true;
    fetch("/api/varieties")
      .then((r) => (r.ok ? r.json() : null))
      .then((payload) => {
        if (active && payload?.success && Array.isArray(payload.data)) {
          setLiveVarieties(payload.data);
        }
      })
      .catch(() => {
        // Fallback smoothly to default static catalog & pricing
      });
    return () => {
      active = false;
    };
  }, []);

  const getVarietyRecord = (varietyName: string) =>
    liveVarieties.find(
      (v) => v.name.trim().toLowerCase() === varietyName.trim().toLowerCase()
    );

  const getPackOptionsForVariety = (varietyName: string): PackOption[] => {
    const record = getVarietyRecord(varietyName);
    const normal = resolvePackPricing(record, "b2b", "normal");
    const mixed = resolvePackPricing(record, "b2b", "mixed");
    return [
      {
        value: "normal" as PackType,
        label: "Normal Pack",
        price: normal.price,
        description: `Single variety, ${normal.weightG}g`,
      },
      {
        value: "mixed" as PackType,
        label: "Mixed Pack",
        price: mixed.price,
        description: `Assorted varieties, ${mixed.weightG}g`,
      },
    ];
  };

  const totalAmount = items.reduce(
    (sum, item) =>
      sum +
      resolvePackPricing(getVarietyRecord(item.varietyName), "b2b", item.packType)
        .price *
        item.quantity,
    0
  );

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitted) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, submitted]);

  const updateItem = (
    varietyName: string,
    updates: Partial<SelectedOrderItem>
  ) => {
    setItems((prev) =>
      prev.map((item) =>
        item.varietyName === varietyName ? { ...item, ...updates } : item
      )
    );
  };

  const removeItem = (varietyName: string) => {
    setItems((prev) => prev.filter((item) => item.varietyName !== varietyName));
  };

  const addVariety = (varietyName: string) => {
    setItems((prev) => {
      if (prev.some((item) => item.varietyName === varietyName)) return prev;
      return [...prev, { varietyName, packType: "normal", quantity: 1 }];
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitted || submitting) return;

    const digits = phone.replace(/\D/g, "");
    if (!businessName.trim() || !contactPerson.trim() || digits.length < 10) {
      setError(
        "Please enter your business name, contact person, and a valid 10-digit phone number."
      );
      return;
    }
    if (items.length === 0) {
      setError("Please select at least one microgreen variety.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/b2b-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: businessName.trim(),
          contactPerson: contactPerson.trim(),
          phone: phone.trim(),
          businessType,
          items,
          notes: notes.trim(),
          idempotencyKey,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to submit B2B order request.");
      }
      setOrderReference(data.orderReference);
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/75 p-4 backdrop-blur-sm"
      onClick={submitted ? undefined : onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="b2b-order-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.22 }}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-forest-900/15 bg-cream-50 p-6 shadow-2xl sm:p-8"
      >
        {!submitted && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close B2B order request modal"
            className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-forest-900/15 bg-white text-forest-900 transition-colors hover:bg-cream-100"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {!submitted ? (
          <>
            <div className="pr-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-900/8 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-leaf-600">
                <Sprout className="h-3.5 w-3.5" />
                <span>B2B Kitchen Order Request</span>
              </span>
              <h3
                id="b2b-order-modal-title"
                className="mt-3 font-serif text-3xl font-semibold text-forest-950"
              >
                Order for Restaurants, Cafes &amp; Juice Shops
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-700">
                No door delivery or online checkout needed. Submit your outlet
                details and our team will call within 24 hours to confirm batch
                availability and nearest pickup hub.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="b2b-business-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-forest-900"
                  >
                    Business Name *
                  </label>
                  <input
                    id="b2b-business-name"
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g., Green Leaf Cafe"
                    className="mt-1.5 w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 placeholder:text-stone-500/60 focus:border-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-900/15"
                  />
                </div>
                <div>
                  <label
                    htmlFor="b2b-contact-person"
                    className="block text-xs font-semibold uppercase tracking-wider text-forest-900"
                  >
                    Contact Person *
                  </label>
                  <input
                    id="b2b-contact-person"
                    type="text"
                    required
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    placeholder="e.g., Priya Sharma"
                    className="mt-1.5 w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 placeholder:text-stone-500/60 focus:border-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-900/15"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="b2b-phone"
                    className="block text-xs font-semibold uppercase tracking-wider text-forest-900"
                  >
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="b2b-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="mt-1.5 w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 placeholder:text-stone-500/60 focus:border-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-900/15"
                  />
                </div>
                <div>
                  <label
                    htmlFor="b2b-business-type"
                    className="block text-xs font-semibold uppercase tracking-wider text-forest-900"
                  >
                    Business Type *
                  </label>
                  <select
                    id="b2b-business-type"
                    value={businessType}
                    onChange={(e) =>
                      setBusinessType(e.target.value as B2BBusinessType)
                    }
                    className="mt-1.5 w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 focus:border-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-900/15"
                  >
                    {B2B_BUSINESS_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {BUSINESS_TYPE_LABELS[type]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <OrderPackSelector
                items={items}
                packOptions={B2B_PACK_OPTIONS}
                varieties={liveVarieties.map((v) => ({
                  id: v.id,
                  name: v.name,
                  isPremium: Boolean(v.is_premium),
                }))}
                getPackOptionsForVariety={getPackOptionsForVariety}
                totalAmount={totalAmount}
                onAddVariety={addVariety}
                onRemoveVariety={removeItem}
                onUpdateItem={updateItem}
              />

              <div>
                <label
                  htmlFor="b2b-notes"
                  className="block text-xs font-semibold uppercase tracking-wider text-forest-900"
                >
                  Notes (Optional)
                </label>
                <textarea
                  id="b2b-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred pickup day, recurring frequency, kitchen prep notes..."
                  className="mt-1.5 w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 placeholder:text-stone-500/60 focus:border-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-900/15"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800"
                >
                  {error}
                </p>
              )}

              <div className="space-y-2.5">
                <div className="rounded-2xl border border-forest-900/10 bg-cream-100/80 p-3.5 text-xs text-stone-700">
                  <div className="flex items-center gap-2 font-semibold text-forest-900">
                    <Building2 className="h-3.5 w-3.5 text-leaf-600" />
                    <span>Direct Selling Hub Pickup · No Door Delivery</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-leaf-600/20 bg-leaf-400/10 p-3.5 text-xs text-forest-900">
                  <div className="flex items-center gap-2">
                    <Info className="h-3.5 w-3.5 shrink-0 text-leaf-600" />
                    <span>
                      B2B Pricing — Normal Pack: ₹{B2B_PACK_PRICES.normal}{" "}
                      ({B2B_PACK_WEIGHTS_G.normal}g) · Mixed Pack: ₹{B2B_PACK_PRICES.mixed} ({B2B_PACK_WEIGHTS_G.mixed}g)
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-forest-900 px-6 py-3.5 text-sm font-semibold text-cream-50 transition-colors hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Submitting B2B Request...</span>
                  </>
                ) : (
                  <span>
                    Submit B2B Order Request — ₹
                    {totalAmount.toLocaleString("en-IN")}
                  </span>
                )}
              </button>
            </form>
          </>
        ) : (
          <div className="py-4 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-leaf-600/15 text-leaf-600">
              <CheckCircle2 className="h-8 w-8" />
            </span>
            <span className="mt-4 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              Order Status: Pending
            </span>
            <h3 className="mt-3 font-serif text-3xl font-semibold text-forest-950">
              B2B Order Request Submitted
            </h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-stone-700">
              {ORDER_SUCCESS_MESSAGE}
            </p>

            <div className="mt-6 rounded-2xl border border-forest-900/10 bg-white p-4 text-left text-xs text-stone-700">
              <div className="flex items-center justify-between border-b border-forest-900/8 pb-2">
                <span className="font-semibold text-forest-900">
                  B2B Reference
                </span>
                <span className="font-mono font-semibold text-forest-950">
                  {orderReference}
                </span>
              </div>
              <p className="mt-2 font-medium text-forest-950">
                {businessName} ·{" "}
                {items
                  .map(
                    (i) =>
                      `${i.varietyName} (${i.packType === "normal" ? "Normal" : "Mixed"}) × ${i.quantity}`
                  )
                  .join(", ")}
              </p>
              <p className="mt-1 font-semibold text-forest-950">
                Estimated Total: ₹{totalAmount.toLocaleString("en-IN")}
              </p>
              <p className="mt-2 text-[11px] text-stone-500">
                Please keep this reference handy when our team contacts you.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-full bg-forest-900 px-7 py-3 text-sm font-semibold text-cream-50 transition-colors hover:bg-forest-800"
            >
              Done
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

export function B2BOrderModal({
  isOpen,
  initialVariety,
  onClose,
}: B2BOrderModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <B2BOrderModalContent
          key={initialVariety || "default-b2b"}
          initialVariety={initialVariety}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
}
