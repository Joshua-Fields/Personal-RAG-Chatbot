import * as React from "react"
import { cn } from "@/lib/utils"
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "w-full rounded-xl border border-[var(--brand-300)] bg-white px-3 py-2 text-sm outline-none placeholder:text-zinc-500 focus-visible:ring-2 focus-visible:ring-[var(--brand-300)]/40 focus-visible:ring-offset-2 ring-offset-white disabled:opacity-60",
        className
      )}
      {...props}
    />
  )
)
Input.displayName = "Input"
