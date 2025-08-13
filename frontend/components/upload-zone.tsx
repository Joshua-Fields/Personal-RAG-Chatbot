"use client"
import * as React from "react"
import { Button } from "@/components/ui/button"

export function UploadZone({ onUploaded }: { onUploaded: (stats: any) => void }) {
  const [busy, setBusy] = React.useState(false)
  const [fileNames, setFileNames] = React.useState<string[]>([])
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const [dragActive, setDragActive] = React.useState(false)

  async function handleUpload(selected: FileList | null) {
    if (!selected || selected.length === 0) return
    setBusy(true)
    try {
      setFileNames(Array.from(selected).map(f => f.name))
      const fd = new FormData()
      Array.from(selected).forEach(f => fd.append("files", f))
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/ingest`, {
        method: "POST",
        body: fd
      })
      const data = await res.json()
      onUploaded(data)
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    e.stopPropagation()
    if (!dragActive) setDragActive(true)
  }

  function handleDragLeave(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    e.stopPropagation()
    if (dragActive) setDragActive(false)
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    const dropped = e.dataTransfer?.files
    if (dropped && dropped.length) {
      handleUpload(dropped)
    }
  }

  return (
    <div className="space-y-3">
      <div
        className={`rounded-xl border p-3 transition-colors ${dragActive ? "border-white/70 bg-white/20" : "border-white/30 bg-white/10"}`}
        onDragOver={handleDragOver}
        onDragEnter={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="h-9 px-3"
          >
            {busy ? "Indexing…" : "Choose Files"}
          </Button>
          <div className="text-sm text-white/90">
            {fileNames.length > 0 ? `${fileNames.length} file(s) selected` : "Drop files here"}
          </div>
        </div>
        <div className={`mt-3 rounded-lg border-2 border-dashed px-3 py-6 text-center text-sm ${dragActive ? "border-white/70 bg-white/10" : "border-white/20"}`}>
          Drag & drop files here, or use the button above
        </div>
        {fileNames.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {fileNames.map((n, i) => (
              <span key={i} className="rounded-full bg-white/15 px-2 py-0.5 text-xs text-white">
                {n}
              </span>
            ))}
          </div>
        )}
        <input ref={inputRef} hidden multiple type="file" onChange={e => handleUpload(e.target.files)} />
      </div>
    </div>
  )
}
