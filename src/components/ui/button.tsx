import * as React from "react"
import { cn } from "@/lib/utils"

type Variant = "primary" | "secondary" | "dark" | "ghost" | "danger"
type Size = "md" | "lg" | "sm" | "icon"

const variants: Record<Variant, string> = {
  // Clay: label 18–20px tebal supaya lolos kontras teks besar (4.06:1).
  primary: "chunky bg-clay-500 text-white [--chunk:#8c4325] hover:bg-clay-600",
  secondary: "chunky border-2 border-navy-200 bg-white text-navy-900 [--chunk:#c3cad9] hover:bg-navy-50",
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
