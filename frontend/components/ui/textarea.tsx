import * as React from "react"
import { cn } from "@/lib/utils"
export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "w-full rounded-xl border border-[var(--brand-300)] bg-white px-3 py-2 text-sm outline-none min-h-[100px] placeholder:text-zinc-500 focus-visible:ring-2 focus-visible:ring-[var(--brand-300)]/40 focus-visible:ring-offset-2 ring-offset-white disabled:opacity-60",
        className
      )}
      {...props}
    />
  )
)
Textarea.displayName = "Textarea"
