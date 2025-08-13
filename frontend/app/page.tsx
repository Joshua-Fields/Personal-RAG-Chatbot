"use client"
import { UploadZone } from "@/components/upload-zone"
import Chat from "@/components/chat";
import { useCallback, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"

export default function Page() {
  const [stats, setStats] = useState<any | null>(null)
  const [clearing, setClearing] = useState(false)
  const [clearSignal, setClearSignal] = useState(0)

  const backendUrl = useMemo(
    () => process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000",
    []
  )

  const clearIndex = useCallback(async () => {
    setClearing(true)
    try {
      await fetch(`${backendUrl}/clear`, { method: "POST" })
      setStats(null)
      setClearSignal((s) => s + 1)
    } finally {
      setClearing(false)
    }
  }, [backendUrl])

  return (
    <main className="min-h-screen grid grid-rows-[auto_1fr]">
      {/* Global header */}
      <header className="sticky top-0 z-10 border-b border-[var(--brand-700)] bg-white">
        <div className="mx-auto max-w-[1400px] px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="text-base font-semibold text-[var(--brand-700)]">📚 Personal Knowledge Chatbot</div>
            <div className="ml-auto text-sm text-[var(--brand-700)]/80">FastAPI + Next.js</div>
          </div>
        </div>
      </header>

      {/* Main content area */}
      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-4 p-4 lg:grid-cols-[340px_1fr]">
        {/* Sidebar */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-[var(--brand-700)] bg-[var(--brand-700)] p-4 text-white">
            <h2 className="mb-2 text-lg font-medium">Upload & Index</h2>
            <UploadZone onUploaded={setStats} />
            {stats && (
              <div className="mt-3 text-sm opacity-90">
                Added <b>{stats.added}</b> chunks, skipped <b>{stats.skipped}</b> duplicates across <b>{stats.files}</b> files.
              </div>
            )}
            <div className="mt-4">
              <Button variant="outline" onClick={clearIndex} disabled={clearing}>
                {clearing ? "Clearing…" : "Clear Index"}
              </Button>
            </div>
          </div>
        </aside>

        {/* Chat area */}
        <section className="min-h-0">
          <div className="h-[calc(100vh-120px)] min-h-0">
            <Chat clearSignal={clearSignal} />
          </div>
        </section>
      </div>
    </main>
  )
}
