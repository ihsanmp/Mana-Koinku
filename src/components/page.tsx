import { motion, useReducedMotion } from "motion/react"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/** Transisi antarhalaman: naik sedikit + fade + blur tipis (blur menyamarkan crossfade). */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.main
      className={cn("w-full", className)}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, filter: "blur(6px)" }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, filter: "blur(4px)", transition: { duration: 0.18 } }}
      transition={{ duration: 0.42, ease: [0.23, 1, 0.32, 1] }}
    >
      {children}
    </motion.main>
  )
}

/** Panel kaca navy yang "berubah bentuk" saat pindah layar (layoutId bersama). */
export function Stage({ children, className, id = "panggung" }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <motion.section
      layoutId={id}
      transition={{ type: "spring", duration: 0.6, bounce: 0.12 }}
      className={cn("glass-dark relative overflow-hidden rounded-[32px]", className)}
    >
      <div aria-hidden className="dots-dark pointer-events-none absolute inset-0 -z-10" />
      {children}
    </motion.section>
  )
}

export function Overline({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("eyebrow text-clay-600", className)}>{children}</p>
}
