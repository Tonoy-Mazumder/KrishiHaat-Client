"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Loader2, Send, Bot, User as UserIcon, Sparkles, ShieldAlert } from "lucide-react";

interface ChatMessage {
  role: "user" | "ai";
  text: string;
}

const MAX_MESSAGE_LENGTH = 500;

export default function AiAssistantPage() {
  const { user, isLoading, signOut } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const isBuyer = user?.role === "user";

  useEffect(() => {
    // Scroll to bottom whenever messages or loading change.
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const canSend = !loading && isBuyer && input.trim().length > 0;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || !isBuyer) return;

    const trimmed = input.trim();
    if (trimmed.length === 0 || trimmed.length > MAX_MESSAGE_LENGTH) return;

    // Prevent duplicate submissions.
    setLoading(true);
    setError("");
    setInput("");

    setMessages((prev) => [
      ...prev,
      { role: "user", text: trimmed },
    ]);

    try {
      const res = await apiRequest<{ success: boolean; data: { response: string } }>("/api/ai/chat", {
        method: "POST",
        body: { message: trimmed },
      });
      const reply = res?.data?.response;
      if (!reply) throw new Error("No response from the AI service.");
      setMessages((prev) => [...prev, { role: "ai", text: reply }]);
    } catch (err: any) {
      setError(err?.message || "Failed to get a response from the assistant.");
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Sorry, something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) return <main className="p-8">Loading...</main>;

  return (
    <main className="min-h-screen flex flex-col bg-background">
      <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-black dark:text-white">Harvest Assistant</h1>
          <span className="rounded-full bg-surface-container-low px-2 py-0.5 text-xs text-primary">Gemini</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-zinc-500 dark:text-zinc-400">{user?.name || user?.email}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void signOut();
            }}
          >
            Log out
          </Button>
        </div>
      </div>

      <div className="flex-1 max-w-3xl w-full mx-auto p-4 md:p-6">
        {!isBuyer ? (
          <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg p-4">
            <ShieldAlert className="w-5 h-5" />
            <div>
              <strong>Restricted access.</strong> The Harvest Assistant is available to buyers only.
            </div>
          </div>
        ) : (
          <div className="flex flex-col h-[70vh] bg-surface-container-lowest rounded-2xl border border-outline-variant/60 shadow-sm">
            {/* Chat area */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 && !loading && (
                <div className="flex items-center gap-3 text-on-surface-variant bg-[#f7f5f0] rounded-xl p-4">
                  <Sparkles className="w-5 h-5" />
                  <div className="text-sm">
                    <strong>Welcome!</strong> I can help you understand available crops and harvest
                    batches. Ask me about crops, districts, prices, or pre-orders.
                  </div>
                </div>
              )}

              {messages.map((m, i) => (
                <div
                  key={`${m.role}-${i}`}
                  className={`flex items-start gap-2 ${m.role === "user" ? "flex-row-reverse" : ""}`}
                >
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${m.role === "user" ? "bg-secondary text-white" : "bg-surface-container-low text-primary"}`}>
                    {m.role === "user" ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div className={`max-w-[80%] rounded-xl px-3 py-2 text-sm ${m.role === "user" ? "bg-secondary text-white" : "bg-surface-container-low text-on-surface"}`}>
                    {m.text}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-on-surface-variant text-sm">
                  <Loader2 className="w-4 h-4 animate-spin" /> Thinking...
                </div>
              )}
            </div>

            {/* Error */}
            {error && (
              <div className="border-t border-red-100 bg-red-50 px-4 py-2 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Input */}
            <form onSubmit={handleSend} className="border-t border-[#e8f3ec] p-3">
              <div className="flex items-end gap-2">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  rows={2}
                  maxLength={MAX_MESSAGE_LENGTH}
                  disabled={!isBuyer}
                  placeholder="Ask about crops or harvest batches..."
                  className="flex-1 resize-none rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                />
                <Button
                  type="submit"
                  disabled={!canSend}
                  className="bg-secondary text-white hover:bg-[#1b4332] h-full"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
              <div className="mt-1 text-xs text-zinc-500">
                {input.length}/{MAX_MESSAGE_LENGTH} characters · {input.trim().length > MAX_MESSAGE_LENGTH ? "Message too long" : ""}
              </div>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
