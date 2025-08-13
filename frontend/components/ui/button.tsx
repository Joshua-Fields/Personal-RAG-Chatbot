import * as React from "react"
import { cn } from "@/lib/utils"

type ButtonVariant = "primary" | "ghost" | "outline" | "secondary"

export const Button = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }
>(({ className, variant = "primary", disabled, ...props }, ref) => (
  <button
    ref={ref}
    disabled={disabled}
    className={cn(
      "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 focus-visible:ring-offset-2 ring-offset-white disabled:opacity-60 disabled:cursor-not-allowed",
      variant === "primary" && "bg-[var(--brand-700)] text-white hover:brightness-110",
      variant === "ghost" && "bg-transparent text-[var(--brand-700)] hover:bg-[var(--brand-100)]",
      variant === "outline" && "border border-white/70 text-white bg-transparent hover:bg-white/10",
      variant === "secondary" && "bg-[var(--brand-100)] text-[var(--brand-700)] hover:bg-[var(--brand-200)]",
      className
    )}
    {...props}
  />
))
Button.displayName = "Button"
