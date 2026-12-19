"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Bot,
  ChefHat,
  HeartPulse,
  KeyRound,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  Sprout,
} from "lucide-react";
import { AI_PREVIEW_PROMPTS } from "@/data/microgreens";
import { Reveal } from "@/components/Reveal";

interface AiAssistantProps {
  onSelectVariety: (varietyName: string) => void;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommendedVarieties?: string[];
}

const SUGGESTED_PROMPTS = [
  { category: "Dosa Pairing", prompt: "Which microgreen is best for crispy masala dosa?" },
  { category: "Nutrition", prompt: "What are the key health benefits of microgreens?" },
  { category: "Smoothies", prompt: "Which mild microgreens blend well in smoothies?" },
  { category: "Storage", prompt: "How should I wash and store fresh microgreens?" },
  { category: "Ordering", prompt: "How do individual & B2B pickup orders work?" },
  { category: "Growing", prompt: "How are Aarohan microgreens grown and harvested?" },
];

function createMessageId(prefix: string): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function AiAssistant({ onSelectVariety }: AiAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [configChecked, setConfigChecked] = useState(false);
  const [aiConfigured, setAiConfigured] = useState<boolean>(false);
  const [activeProvider, setActiveProvider] = useState<string | null>(null);
  const [selectedRefId, setSelectedRefId] = useState(AI_PREVIEW_PROMPTS[0].id);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/ai-assistant")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data && typeof data.configured === "boolean") {
          setAiConfigured(data.configured);
          setActiveProvider(data.provider ?? null);
        } else {
          setAiConfigured(false);
        }
      })
      .catch(() => {
        if (active) setAiConfigured(false);
      })
      .finally(() => {
        if (active) setConfigChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const scrollChatToBottom = useCallback(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, []);

  useEffect(() => {
    scrollChatToBottom();
  }, [messages, isLoading, scrollChatToBottom]);

  const sendMessageText = useCallback(
    async (rawText: string) => {
      const message = rawText.trim();
      if (!message || isLoading) return;

      const userMessage: ChatMessage = {
        id: createMessageId("user"),
        role: "user",
        content: message,
      };

      const nextHistory = [...messages, userMessage];
      setMessages(nextHistory);
      setInputValue("");
      setIsLoading(true);

      try {
        const response = await fetch("/api/ai-assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: nextHistory.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
        });

        const data = await response.json();

        if (response.status === 503 || data.configured === false) {
          setAiConfigured(false);
          setMessages((prev) => [
            ...prev,
            {
              id: createMessageId("config"),
              role: "assistant",
              content:
                data.error ||
                "The live AI assistant requires a server-side provider API key (GEMINI_API_KEY, OPENAI_API_KEY, or ANTHROPIC_API_KEY).",
            },
          ]);
          return;
        }

        if (!response.ok || !data.success || !data.response) {
          throw new Error(data.error || "Unable to get a response right now.");
        }

        setMessages((prev) => [
          ...prev,
          {
            id: createMessageId("assistant"),
            role: "assistant",
            content: data.response,
            recommendedVarieties: Array.isArray(data.recommendedVarieties)
              ? data.recommendedVarieties
              : undefined,
          },
        ]);
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            id: createMessageId("error"),
            role: "assistant",
            content:
              err instanceof Error
                ? err.message
                : "I could not reach the AI service just now. Please try again shortly.",
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, messages]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessageText(inputValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessageText(inputValue);
    }
  };

  const activeReference =
    AI_PREVIEW_PROMPTS.find((item) => item.id === selectedRefId) ??
    AI_PREVIEW_PROMPTS[0];

  return (
    <section
      id="ai-assistant"
      className="scroll-mt-20 bg-cream-100/80 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Capabilities */}
          <Reveal className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-leaf-600/25 bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-leaf-600">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {!configChecked
                  ? "Botanical AI Guide"
                  : aiConfigured
                    ? `Live AI · ${activeProvider?.toUpperCase() || "Connected"}`
                    : "AI Provider Setup Required"}
              </span>
            </span>

            <h2 className="mt-4 font-serif text-3xl font-medium tracking-tight text-forest-950 sm:text-5xl">
              Meet the Aarohan Botanical Assistant
            </h2>
            <p className="mt-4 text-base leading-relaxed text-stone-700">
              Ask questions about our six microgreen varieties, small-batch
              growing methods, nutrition, kitchen recipes, and hub-pickup
              ordering for households or cafes.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: Sprout,
                  title: "Growing & Varieties",
                  desc: "Harvest windows, flavour notes, and clean cultivation.",
                },
                {
                  icon: HeartPulse,
                  title: "Nutrition Facts",
                  desc: "Vitamins, trace minerals, and daily whole-food pairing.",
                },
                {
                  icon: ChefHat,
                  title: "Indian & Global Recipes",
                  desc: "Dosa toppings, smoothies, wraps, salads, and care tips.",
                },
                {
                  icon: Sparkles,
                  title: "Ordering & B2B",
                  desc: "₹30/₹50 packs, B2B ₹50/₹70 packs, and 24h callback flow.",
                },
              ].map((cap) => {
                const Icon = cap.icon;
                return (
                  <div
                    key={cap.title}
                    className="rounded-2xl border border-forest-900/10 bg-white p-4 shadow-xs"
                  >
                    <Icon className="h-5 w-5 text-leaf-600" />
                    <h3 className="mt-2.5 text-sm font-semibold text-forest-950">
                      {cap.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      {cap.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </Reveal>

          {/* Right Assistant Surface */}
          <Reveal delay={0.1} className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-forest-900/15 bg-white shadow-sm">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-forest-900/10 bg-forest-950 px-6 py-4 text-cream-50">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest-800 text-lime-300">
                    <Bot className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">
                      Aarohan Kitchen &amp; Greens Guide
                    </p>
                    <p className="text-[11px] text-cream-200/75">
                      {!configChecked
                        ? "Checking server AI configuration..."
                        : aiConfigured
                          ? "Connected to live server-side AI provider"
                          : "Server AI key not configured · Showing curated care guide"}
                    </p>
                  </div>
                </div>

                {aiConfigured && messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMessages([])}
                    className="inline-flex items-center gap-1 rounded-full border border-cream-50/20 px-3 py-1 text-[11px] font-medium text-cream-200/90 transition-colors hover:bg-forest-800"
                    aria-label="Reset conversation"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              {/* Loading check */}
              {!configChecked ? (
                <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
                  <Loader2 className="h-6 w-6 animate-spin text-leaf-600" />
                  <p className="text-sm text-stone-600">
                    Verifying AI provider configuration...
                  </p>
                </div>
              ) : !aiConfigured ? (
                /* Honest Server Configuration Requirement + Curated Botanical Reference */
                <div className="space-y-5 p-6 sm:p-7">
                  <div className="rounded-2xl border border-amber-300/60 bg-amber-50/90 p-4 text-amber-950">
                    <div className="flex items-start gap-3">
                      <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                      <div className="text-xs leading-relaxed">
                        <p className="font-semibold text-amber-950">
                          Live AI Chat Requires Server-Side Provider Credentials
                        </p>
                        <p className="mt-1 text-amber-900/90">
                          No AI API key is currently configured on the server.
                          To activate real-time botanical Q&amp;A, add one of{" "}
                          <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[11px]">
                            GEMINI_API_KEY
                          </code>
                          ,{" "}
                          <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[11px]">
                            OPENAI_API_KEY
                          </code>
                          , or{" "}
                          <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[11px]">
                            ANTHROPIC_API_KEY
                          </code>{" "}
                          in your environment variables.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Verified Static Botanical Reference */}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Quick Botanical Reference
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {AI_PREVIEW_PROMPTS.map((item) => {
                        const isSelected = item.id === selectedRefId;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedRefId(item.id)}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                              isSelected
                                ? "bg-forest-900 text-cream-50"
                                : "border border-forest-900/15 bg-cream-50 text-forest-900 hover:bg-cream-100"
                            }`}
                          >
                            {item.category}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeReference.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-2xl border border-forest-900/10 bg-cream-50 p-5"
                    >
                      <p className="text-xs font-semibold uppercase tracking-wider text-leaf-600">
                        {activeReference.prompt}
                      </p>
                      <h3 className="mt-2 font-serif text-xl font-semibold text-forest-950">
                        {activeReference.responseTitle}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-stone-700">
                        {activeReference.responseBody}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                          Order variety:
                        </span>
                        {activeReference.recommendedVarieties.map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => onSelectVariety(v)}
                            className="rounded-full border border-forest-900/15 bg-white px-3 py-1 text-xs font-semibold text-forest-900 transition-colors hover:bg-forest-900 hover:text-cream-50"
                          >
                            {v} +
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  <div className="flex items-center gap-2 rounded-2xl border border-forest-900/10 bg-cream-50/70 px-4 py-3 text-xs text-stone-500">
                    <AlertCircle className="h-4 w-4 shrink-0 text-stone-400" />
                    <span>
                      Live chat input unlocks automatically once an AI provider
                      key is set in server environment variables.
                    </span>
                  </div>
                </div>
              ) : (
                /* Live Configured AI Chat */
                <>
                  <div className="border-b border-forest-900/8 bg-cream-50/70 px-6 py-3">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                      Suggested Questions
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {SUGGESTED_PROMPTS.map((item) => (
                        <button
                          key={item.prompt}
                          type="button"
                          disabled={isLoading}
                          onClick={() => void sendMessageText(item.prompt)}
                          className="rounded-full border border-forest-900/15 bg-white px-3 py-1 text-xs font-medium text-forest-900 transition-colors hover:border-forest-900 hover:bg-forest-900 hover:text-cream-50 disabled:opacity-50"
                        >
                          {item.category}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div
                    ref={messagesContainerRef}
                    className="max-h-[430px] min-h-[260px] space-y-4 overflow-y-auto p-6"
                  >
                    {messages.length === 0 ? (
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream-100 text-forest-900">
                          <Sprout className="h-4 w-4 text-leaf-600" />
                        </span>
                        <div className="flex-1 rounded-2xl rounded-tl-xs border border-forest-900/10 bg-cream-50 p-4 sm:p-5">
                          <p className="font-serif text-xl font-semibold text-forest-950">
                            Namaste! Ask anything about microgreens.
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-stone-700">
                            Try a suggested topic above or type your question
                            about varieties, nutrition, Indian recipes, growing
                            methods, or ordering for pickup.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <AnimatePresence initial={false}>
                        {messages.map((message) => (
                          <motion.div
                            key={message.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            {message.role === "user" ? (
                              <div className="flex justify-end">
                                <div className="max-w-[82%] rounded-2xl rounded-br-xs bg-forest-900 px-4 py-3 text-sm text-cream-50 shadow-xs">
                                  {message.content}
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-start gap-3">
                                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream-100 text-forest-900">
                                  <Sprout className="h-4 w-4 text-leaf-600" />
                                </span>
                                <div className="flex-1 rounded-2xl rounded-tl-xs border border-forest-900/10 bg-cream-50 p-4">
                                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-stone-700">
                                    {message.content}
                                  </p>
                                  {message.recommendedVarieties &&
                                    message.recommendedVarieties.length > 0 && (
                                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-forest-900/8 pt-3">
                                        <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                                          Request:
                                        </span>
                                        {message.recommendedVarieties.map((v) => (
                                          <button
                                            key={v}
                                            type="button"
                                            onClick={() => onSelectVariety(v)}
                                            className="rounded-full border border-forest-900/15 bg-white px-3 py-1 text-xs font-semibold text-forest-900 transition-colors hover:bg-forest-900 hover:text-cream-50"
                                          >
                                            {v} +
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                </div>
                              </div>
                            )}
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    )}

                    {isLoading && (
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream-100 text-forest-900">
                          <Loader2 className="h-4 w-4 animate-spin text-leaf-600" />
                        </span>
                        <div className="rounded-2xl rounded-tl-xs border border-forest-900/10 bg-cream-50 px-4 py-3 text-xs text-stone-600">
                          Thinking about fresh pairings &amp; nutrition...
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Chat Input */}
                  <div className="border-t border-forest-900/10 p-4 sm:p-5">
                    <form onSubmit={handleSubmit} className="flex items-end gap-2">
                      <textarea
                        ref={inputRef}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask about varieties, growing methods, nutrition, recipes, or ordering..."
                        rows={1}
                        disabled={isLoading}
                        aria-label="Ask the Aarohan Assistant"
                        className="max-h-28 min-h-[44px] flex-1 resize-none rounded-2xl border border-forest-900/15 bg-cream-50/70 px-4 py-3 text-sm text-forest-950 placeholder:text-stone-500/70 focus:border-forest-800 focus:bg-white focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={!inputValue.trim() || isLoading}
                        aria-label="Send message"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest-900 text-cream-50 transition-colors hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                      </button>
                    </form>
                    <p className="mt-2 text-center text-[11px] text-stone-500">
                      No door delivery · Team calls within 24 hours · Direct hub pickup
                    </p>
                  </div>
                </>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
