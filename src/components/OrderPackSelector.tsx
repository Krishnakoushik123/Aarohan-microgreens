"use client";

import { Check, Minus, Plus, X } from "lucide-react";
import { MICROGREENS } from "@/data/microgreens";
import type { PackType } from "@/lib/business-rules";

export interface SelectedOrderItem {
  varietyName: string;
  packType: PackType;
  quantity: number;
}

export interface PackOption {
  value: PackType;
  label: string;
  price: number;
  description: string;
}

interface OrderPackSelectorProps {
  items: SelectedOrderItem[];
  packOptions: PackOption[];
  varieties?: Array<{ id: string; name: string; isPremium?: boolean }>;
  getPackOptionsForVariety?: (varietyName: string) => PackOption[];
  totalAmount: number;
  onAddVariety: (varietyName: string) => void;
  onRemoveVariety: (varietyName: string) => void;
  onUpdateItem: (varietyName: string, updates: Partial<SelectedOrderItem>) => void;
}

export function OrderPackSelector({
  items,
  packOptions,
  varieties,
  getPackOptionsForVariety,
  totalAmount,
  onAddVariety,
  onRemoveVariety,
  onUpdateItem,
}: OrderPackSelectorProps) {
  const varietyList =
    varieties && varieties.length > 0
      ? varieties
      : MICROGREENS.map((m) => ({ id: m.id, name: m.name, isPremium: false }));

  return (
    <div className="space-y-4">
      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-forest-900">
          Select Microgreen Varieties *
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {varietyList.map((item) => {
            const isSelected = items.some((i) => i.varietyName === item.name);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  isSelected
                    ? onRemoveVariety(item.name)
                    : onAddVariety(item.name)
                }
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? "bg-forest-900 text-cream-50"
                    : "border border-forest-900/15 bg-white text-forest-900 hover:bg-cream-100"
                }`}
              >
                {isSelected && <Check className="h-3.5 w-3.5" />}
                <span>{item.name}</span>
                {item.isPremium && (
                  <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-amber-800">
                    Premium
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {items.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-forest-900">
              Selected Packs
            </span>
            <span className="text-sm font-semibold text-forest-950">
              Estimated Total: ₹{totalAmount.toLocaleString("en-IN")}
            </span>
          </div>

          <div className="space-y-3">
            {items.map((item) => {
              const itemOptions = getPackOptionsForVariety
                ? getPackOptionsForVariety(item.varietyName)
                : packOptions;
              const packPrice =
                itemOptions.find((p) => p.value === item.packType)?.price ?? 0;
              const itemTotal = packPrice * item.quantity;
              const activePack = itemOptions.find(
                (p) => p.value === item.packType
              );

              return (
                <div
                  key={item.varietyName}
                  className="rounded-2xl border border-forest-900/10 bg-white p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-forest-950">
                          {item.varietyName}
                        </span>
                        <span className="text-xs text-stone-500">
                          × {item.quantity}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap gap-2">
                        {itemOptions.map((pack) => (
                          <button
                            key={pack.value}
                            type="button"
                            onClick={() =>
                              onUpdateItem(item.varietyName, {
                                packType: pack.value,
                              })
                            }
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                              item.packType === pack.value
                                ? "bg-forest-900 text-cream-50"
                                : "border border-forest-900/15 bg-white text-forest-900 hover:bg-cream-100"
                            }`}
                          >
                            {pack.label}{" "}
                            <span className="text-[10px]">(₹{pack.price})</span>
                          </button>
                        ))}
                      </div>

                      {activePack && (
                        <p className="mt-1.5 text-[11px] text-stone-500">
                          {activePack.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 sm:justify-end">
                      <div className="inline-flex items-center rounded-xl border border-forest-900/15">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateItem(item.varietyName, {
                              quantity: Math.max(1, item.quantity - 1),
                            })
                          }
                          disabled={item.quantity <= 1}
                          aria-label={`Decrease quantity for ${item.varietyName}`}
                          className="p-2 text-forest-900 hover:bg-cream-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-2.5 text-sm font-semibold text-forest-950">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateItem(item.varietyName, {
                              quantity: item.quantity + 1,
                            })
                          }
                          aria-label={`Increase quantity for ${item.varietyName}`}
                          className="p-2 text-forest-900 hover:bg-cream-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="min-w-[52px] text-right text-sm font-semibold text-forest-950">
                        ₹{itemTotal.toLocaleString("en-IN")}
                      </span>

                      <button
                        type="button"
                        onClick={() => onRemoveVariety(item.varietyName)}
                        aria-label={`Remove ${item.varietyName}`}
                        className="p-1.5 text-stone-400 transition-colors hover:text-rose-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
