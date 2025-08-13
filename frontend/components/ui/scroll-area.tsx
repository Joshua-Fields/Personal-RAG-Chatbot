import { cn } from "@/lib/utils"
export function ScrollArea({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("overflow-y-auto thin-scrollbar bg-[var(--brand-100)]/30", className)} {...props} />
}
