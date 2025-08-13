import { cn } from "@/lib/utils"
export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[var(--brand-700)] bg-[var(--brand-700)] text-white p-5 shadow-sm",
        "hover:shadow-md transition-shadow",
        className
      )}
      {...props}
    />
  )
}
