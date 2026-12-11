import * as React from "react"
import { cn } from "@/lib/utils"

type Variant = "primary" | "secondary" | "dark" | "ghost" | "danger"
type Size = "md" | "lg" | "sm" | "icon"

const variants: Record<Variant, string> = {
  // Clay: label 18–20px tebal supaya lolos kontras teks besar (4.06:1).
  primary:
    "bg-clay-500 text-white shadow-[0_10px_24px_-10px_rgb(194_100_63/0.6),inset_0_1px_0_rgb(255_255_255/0.35)] hover:bg-clay-600",
  secondary: "glass text-navy-900",
  dark: "bg-white/10 text-white border border-white/30 backdrop-blur-md hover:bg-white/15",
  ghost: "text-navy-900 hover:bg-navy-900/5",
  danger: "bg-white text-clay-600 border border-clay-500/40 hover:bg-clay-100",
}
const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-[15px] rounded-xl gap-2",
  md: "h-12 px-6 text-[18px] rounded-2xl gap-2.5",
  lg: "h-14 px-7 text-[20px] rounded-2xl gap-3",
  icon: "h-11 w-11 rounded-xl",
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        "press inline-flex select-none items-center justify-center whitespace-nowrap font-display font-extrabold disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  ),
)
Button.displayName = "Button"
