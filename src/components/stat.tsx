import { cn } from "@/lib/utils"

type Props = { label: string; value: string; note?: string; tone?: "light" | "dark"; accent?: boolean; className?: string; size?: "md" | "lg" }

export function Stat({ label, value, note, tone = "light", accent, className, size = "lg" }: Props) {
  const dark = tone === "dark"
  return (
    <div className={cn(dark ? "glass-dark" : "glass", "rounded-[20px] px-6 py-5", className)}>
      <div className={cn("text-[15px] font-semibold", dark ? "text-white/72" : "text-navy-500")}>{label}</div>
      <div
        className={cn(
          "font-display font-black tabular leading-none mt-2",
          size === "lg" ? "text-[56px] tracking-[-0.02em]" : "text-[40px]",
          accent ? "text-clay-500" : dark ? "text-white" : "text-navy-900",
        )}
      >
        {value}
      </div>
      {note && <div className={cn("mt-2 text-[16px]", dark ? "text-white/72" : "text-navy-500")}>{note}</div>}
    </div>
  )
}
