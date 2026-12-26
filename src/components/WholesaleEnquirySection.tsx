"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  Loader2,
  Sparkles,
  Store,
} from "lucide-react";
import { MICROGREENS } from "@/data/microgreens";
import {
  B2B_PACK_PRICES,
  B2B_PACK_WEIGHTS_G,
  BUSINESS_TYPE_LABELS,
  WHOLESALE_BUSINESS_TYPES,
  WHOLESALE_SUCCESS_MESSAGE,
  type WholesaleBusinessType,
} from "@/lib/business-rules";
import { Reveal } from "@/components/Reveal";

interface WholesaleEnquirySectionProps {
  onOpenB2BOrder: () => void;
}

export function WholesaleEnquirySection({
  onOpenB2BOrder,
}: WholesaleEnquirySectionProps) {
  const [businessName, setBusinessName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [businessType, setBusinessType] =
    useState<WholesaleBusinessType>("restaurant");
  const [estimatedWeeklyPacks, setEstimatedWeeklyPacks] = useState("");
  const [preferredVarieties, setPreferredVarieties] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [enquiryReference, setEnquiryReference] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `whl-${Date.now()}`
  );

  const toggleVariety = (name: string) => {
    setPreferredVarieties((prev) =>
      prev.includes(name) ? prev.filter((v) => v !== name) : [...prev, name]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting || enquiryReference) return;

    const digits = phone.replace(/\D/g, "");
    if (!businessName.trim() || !contactPerson.trim() || digits.length < 10) {
      setError(
        "Please enter your business name, contact person, and a valid 10-digit phone number."
      );
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const weeklyPacksNum = estimatedWeeklyPacks.trim()
        ? parseInt(estimatedWeeklyPacks.trim(), 10)
        : null;

      const response = await fetch("/api/wholesale-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: businessName.trim(),
          contactPerson: contactPerson.trim(),
          phone: phone.trim(),
          email: email.trim(),
          businessType,
          estimatedWeeklyPacks:
            weeklyPacksNum && weeklyPacksNum > 0 ? weeklyPacksNum : null,
          preferredVarieties,
          message: message.trim(),
          idempotencyKey,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to submit wholesale enquiry.");
      }

      setEnquiryReference(data.enquiryReference);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit enquiry right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setEnquiryReference("");
    setBusinessName("");
    setContactPerson("");
    setPhone("");
    setEmail("");
    setBusinessType("restaurant");
    setEstimatedWeeklyPacks("");
    setPreferredVarieties([]);
    setMessage("");
    setError("");
    setIdempotencyKey(
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `whl-${Date.now()}`
    );
  };

  return (
    <section
      id="wholesale"
      className="relative scroll-mt-20 overflow-hidden bg-forest-950 py-20 text-cream-50 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-16 h-96 w-96 rounded-full bg-leaf-500/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-lime-400/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Narrative */}
          <Reveal className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-lime-300/25 bg-forest-900 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-lime-300">
              <Building2 className="h-3.5 w-3.5" />
              <span>Wholesale &amp; B2B Partnerships</span>
            </span>

            <h2 className="mt-4 font-serif text-3xl font-medium tracking-tight text-cream-50 sm:text-5xl">
              Built for Restaurants, Cafes &amp; Juice Bars
            </h2>

            <p className="mt-4 text-base leading-relaxed text-cream-200/85">
              Need recurring weekly trays, custom harvest schedules, or want to
              become an authorised Aarohan neighbourhood selling hub? Send a
              wholesale enquiry or place an immediate B2B pack order.
            </p>

            <div className="mt-8 space-y-3">
              <div className="glass-forest rounded-2xl p-4">
                <div className="flex items-center gap-3">
                  <Sparkles className="h-5 w-5 shrink-0 text-lime-300" />
                  <div>
                    <p className="text-sm font-semibold text-cream-50">
                      Transparent B2B Pack Rates
                    </p>
                    <p className="text-xs text-cream-200/80">
                      Normal Pack ₹{B2B_PACK_PRICES.normal} ({B2B_PACK_WEIGHTS_G.normal}g) · Mixed Pack ₹
                      {B2B_PACK_PRICES.mixed} ({B2B_PACK_WEIGHTS_G.mixed}g)
                    </p>
                  </div>
                </div>
              </div>

              <div className="glass-forest rounded-2xl p-4">
                <div className="flex items-center gap-3">
                  <Store className="h-5 w-5 shrink-0 text-lime-300" />
                  <div>
                    <p className="text-sm font-semibold text-cream-50">
                      Direct Hub Pickup Coordination
                    </p>
                    <p className="text-xs text-cream-200/80">
                      No door delivery—our team contacts you within 24 hours to
                      confirm pickup schedule and batch availability.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-7">
              <button
                type="button"
                onClick={onOpenB2BOrder}
                className="inline-flex items-center gap-2 rounded-full border border-lime-300/40 bg-forest-900 px-6 py-3 text-sm font-semibold text-lime-300 transition-colors hover:bg-forest-800"
              >
                <span>Open Quick B2B Pack Order</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </Reveal>

          {/* Right Wholesale Enquiry Form */}
          <Reveal delay={0.1} className="lg:col-span-7">
            <div className="rounded-3xl border border-cream-50/15 bg-cream-50 p-6 text-forest-950 shadow-2xl sm:p-8">
              {!enquiryReference ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-forest-900/10 pb-4">
                    <div>
                      <h3 className="font-serif text-2xl font-semibold text-forest-950 sm:text-3xl">
                        Wholesale &amp; Retail Hub Enquiry
                      </h3>
                      <p className="mt-1 text-xs text-stone-600">
                        All enquiries begin in Pending status and are reviewed
                        within 24 hours.
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold text-amber-800">
                      Status on Submit: Pending
                    </span>
                  </div>

                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="whl-business-name"
                          className="block text-xs font-semibold uppercase tracking-wider text-forest-900"
                        >
                          Business / Outlet Name *
                        </label>
                        <input
                          id="whl-business-name"
                          type="text"
                          required
                          value={businessName}
                          onChange={(e) => setBusinessName(e.target.value)}
                          placeholder="e.g., Fresh Bowl Cafe"
                          className="mt-1.5 w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 placeholder:text-stone-500/70 focus:border-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-900/15"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="whl-contact-person"
                          className="block text-xs font-semibold uppercase tracking-wider text-forest-900"
                        >
                          Contact Person *
                        </label>
                        <input
                          id="whl-contact-person"
                          type="text"
                          required
                          value={contactPerson}
                          onChange={(e) => setContactPerson(e.target.value)}
                          placeholder="e.g., Arjun Rao"
                          className="mt-1.5 w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 placeholder:text-stone-500/70 focus:border-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-900/15"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="whl-phone"
                          className="block text-xs font-semibold uppercase tracking-wider text-forest-900"
                        >
                          Phone / WhatsApp *
                        </label>
                        <input
                          id="whl-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98XXX XXXXX"
                          className="mt-1.5 w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 placeholder:text-stone-500/70 focus:border-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-900/15"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="whl-email"
                          className="block text-xs font-semibold uppercase tracking-wider text-forest-900"
                        >
                          Email (Optional)
                        </label>
                        <input
                          id="whl-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="kitchen@example.com"
                          className="mt-1.5 w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 placeholder:text-stone-500/70 focus:border-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-900/15"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="whl-business-type"
                          className="block text-xs font-semibold uppercase tracking-wider text-forest-900"
                        >
                          Business Category *
                        </label>
                        <select
                          id="whl-business-type"
                          value={businessType}
                          onChange={(e) =>
                            setBusinessType(
                              e.target.value as WholesaleBusinessType
                            )
                          }
                          className="mt-1.5 w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 focus:border-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-900/15"
                        >
                          {WHOLESALE_BUSINESS_TYPES.map((type) => (
                            <option key={type} value={type}>
                              {BUSINESS_TYPE_LABELS[type]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="whl-weekly-packs"
                          className="block text-xs font-semibold uppercase tracking-wider text-forest-900"
                        >
                          Est. Weekly Packs
                        </label>
                        <input
                          id="whl-weekly-packs"
                          type="number"
                          min="1"
                          max="10000"
                          value={estimatedWeeklyPacks}
                          onChange={(e) =>
                            setEstimatedWeeklyPacks(e.target.value)
                          }
                          placeholder="e.g., 25"
                          className="mt-1.5 w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 placeholder:text-stone-500/70 focus:border-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-900/15"
                        />
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
                        Preferred Varieties (Optional)
                      </span>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {MICROGREENS.map((item) => {
                          const selected = preferredVarieties.includes(
                            item.name
                          );
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => toggleVariety(item.name)}
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                                selected
                                  ? "bg-forest-900 text-cream-50"
                                  : "border border-forest-900/15 bg-white text-forest-900 hover:bg-cream-100"
                              }`}
                            >
                              {selected && <Check className="h-3 w-3" />}
                              <span>{item.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="whl-message"
                        className="block text-xs font-semibold uppercase tracking-wider text-forest-900"
                      >
                        Requirements / Pickup Schedule
                      </label>
                      <textarea
                        id="whl-message"
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share preferred varieties, harvest days, or retail hub partnership interest..."
                        className="mt-1.5 w-full rounded-xl border border-forest-900/15 bg-white px-4 py-2.5 text-sm text-forest-950 placeholder:text-stone-500/70 focus:border-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-900/15"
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

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest-900 px-6 py-3.5 text-sm font-semibold text-cream-50 transition-colors hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Submitting Enquiry...</span>
                        </>
                      ) : (
                        <>
                          <span>Submit Wholesale Enquiry</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>
                </>
              ) : (
                <div className="py-8 text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-leaf-600/15 text-leaf-600">
                    <CheckCircle2 className="h-8 w-8" />
                  </span>
                  <span className="mt-4 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                    Status: Pending Review
                  </span>
                  <h3 className="mt-3 font-serif text-3xl font-semibold text-forest-950">
                    Wholesale Enquiry Submitted
                  </h3>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-stone-700">
                    {WHOLESALE_SUCCESS_MESSAGE}
                  </p>
                  <div className="mx-auto mt-6 max-w-sm rounded-2xl border border-forest-900/10 bg-white p-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-forest-900">
                        Enquiry Reference
                      </span>
                      <span className="font-mono font-semibold text-forest-950">
                        {enquiryReference}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-6 rounded-full border border-forest-900/20 bg-white px-6 py-2.5 text-sm font-semibold text-forest-950 transition-colors hover:bg-cream-100"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
