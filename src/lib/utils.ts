import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const nf = new Intl.NumberFormat("id-ID")
export const num = (n: number) => nf.format(Math.round(n))
export const rupiah = (n: number) => "Rp" + nf.format(Math.round(n))
export const pct = (x: number) => `${Math.round(x * 100)}%`

export function downloadFile(name: string, content: string, type = "text/plain") {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 500)
}

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" })
export const fmtDateLong = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })

import { useSyncExternalStore } from "react"
/** Lebar jendela, untuk menyesuaikan ukuran roda di layar sempit. */
export function useViewportWidth() {
  return useSyncExternalStore(
    (l) => {
      window.addEventListener("resize", l)
      return () => window.removeEventListener("resize", l)
    },
    () => window.innerWidth,
  )
}
