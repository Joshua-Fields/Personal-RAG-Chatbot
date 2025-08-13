// frontend/components/chat.tsx
"use client";

import * as React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
// Removed UploadZone here; upload happens in the page-level layout only.

type Citation = { source?: string; page?: number | null };
type Msg = { role: "user" | "assistant"; content: string; citations?: Citation[] };

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

export default function Chat({ clearSignal = 0 }: { clearSignal?: number }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [q, setQ] = useState("");
  const [k, setK] = useState<number>(8);
  const [topN, setTopN] = useState<number>(3);
  const [busy, setBusy] = useState(false);

  // Voice
  const [voiceOn, setVoiceOn] = useState<boolean>(true);
  const [voice, setVoice] = useState<string>("en-GB-SoniaNeural");
  const [speaking, setSpeaking] = useState<boolean>(false);

  // Auto-scroll sentinel
  const endRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  const canSend = useMemo(() => q.trim().length > 0 && !busy, [q, busy]);

  async function speak(text: string, opts?: { voice?: string; rate?: string; volume?: string }) {
    try {
      setSpeaking(true);
      // Stream directly via GET to start playback sooner
      const url = `${BACKEND_URL}/tts?` + new URLSearchParams({
        text,
        voice: opts?.voice ?? voice,
        rate: opts?.rate ?? "+0%",
        volume: opts?.volume ?? "+0%",
      }).toString();
      const audio = new Audio(url);
      await audio.play();
      audio.onended = () => setSpeaking(false);
    } catch (err) {
      console.error("TTS failed:", err);
      setSpeaking(false);
    }
  }

  async function ask() {
    if (!q.trim()) return;
    const userMsg: Msg = { role: "user", content: q.trim() };
    setMessages((m) => [...m, userMsg]);
    setBusy(true);
    try {
      const res = await fetch(`${BACKEND_URL}/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q.trim(), k, top_n: topN }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Query failed: ${res.status}`);
      }
      const data = await res.json();
      const botMsg: Msg = {
        role: "assistant",
        content: data?.answer ?? "(no answer)",
        citations: Array.isArray(data?.citations) ? data.citations : [],
      };
      setMessages((m) => [...m, botMsg]);
      if (voiceOn && data?.answer) await speak(data.answer);
    } catch (err) {
      console.error(err);
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Sorry — something went wrong answering that." },
      ]);
    } finally {
      setBusy(false);
      setQ("");
    }
  }

  // Respond to external clear requests from the page sidebar
  useEffect(() => {
    setMessages([])
  }, [clearSignal])

  // Upload is handled at the page level; no upload handler needed here.

  return (
    <div className="h-full grid grid-rows-[1fr_auto] rounded-2xl border border-[var(--brand-100)] bg-[var(--brand-100)]">
        <ScrollArea className="p-4">
          <div className="space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={[
                    "max-w-[85%] rounded-2xl px-3 py-2 shadow-sm",
                    m.role === "user"
                      ? "bg-[var(--brand-200)] text-zinc-900"
                      : "bg-[var(--brand-300)] text-zinc-900",
                  ].join(" ")}
                >
                  <div className="whitespace-pre-wrap leading-relaxed">{m.content}</div>
                  {m.citations?.length ? (
                    <div className="mt-2 space-x-2 text-xs">
                      {m.citations.map((c, j) => (
                        <span key={j} className="rounded-full bg-[var(--brand-700)] text-white px-2 py-0.5">
                          {c.source}
                          {c.page != null ? ` p.${c.page}` : ""}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}

            {busy && (
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-2xl px-3 py-2 shadow-sm bg-[var(--brand-300)] text-zinc-900 text-sm">
                  Thinking…
                </div>
              </div>
            )}

            {speaking && (
              <div className="flex items-center gap-2 text-xs opacity-70">
                <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-current" />
                Speaking
              </div>
            )}

            {/* Bottom sentinel for auto-scroll */}
            <div ref={endRef} />
          </div>
        </ScrollArea>

        {/* Composer */}
        <div className="border-t border-border p-3 space-y-2">
          {/* Toolbar */}
          <div className="flex items-center gap-3 text-xs text-[var(--brand-700)]">
            <label className="flex select-none items-center gap-2">
              <input
                type="checkbox"
                className="h-4 w-4 accent-current"
                checked={voiceOn}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setVoiceOn(e.target.checked)}
              />
              Voice
            </label>
            <select
              value={voice}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setVoice(e.target.value)}
              className="h-8 rounded-lg border border-[var(--brand-300)] bg-white text-[var(--brand-700)] px-2 py-1 shadow-sm"
            >
              <option value="en-GB-SoniaNeural">en-GB-Sonia</option>
              <option value="en-US-AriaNeural">en-US-Aria</option>
              <option value="en-US-GuyNeural">en-US-Guy</option>
            </select>
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Ask your documents…"
              value={q}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQ(e.target.value)}
              onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                if (e.key === "Enter" && canSend) ask();
              }}
            />
            <Button onClick={ask} disabled={!canSend}>
              {busy ? (
                <span className="inline-flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Thinking
                </span>
              ) : (
                "Ask"
              )}
            </Button>
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-[var(--brand-700)]">
            <label className="flex items-center gap-2">k
              <input
                type="number"
                className="h-8 w-20 rounded-lg border border-[var(--brand-300)] bg-white text-zinc-900 px-2 py-1 shadow-sm"
                value={k}
                min={4}
                max={20}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setK(parseInt(e.target.value || "8", 10))
                }
              />
            </label>
            <label className="flex items-center gap-2">top_n
              <input
                type="number"
                className="h-8 w-20 rounded-lg border border-[var(--brand-300)] bg-white text-zinc-900 px-2 py-1 shadow-sm"
                value={topN}
                min={1}
                max={8}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setTopN(parseInt(e.target.value || "3", 10))
                }
              />
            </label>
          </div>
        </div>
      </div>
  )
}
