import { AnimatePresence, motion } from "motion/react"
import type { ReactNode } from "react"
import logoSrc from "@/assets/logo.webp"
import amati from "@/assets/maskot/amati.webp"
import halo from "@/assets/maskot/halo.webp"
import jelaskan from "@/assets/maskot/jelaskan.webp"
import kaget from "@/assets/maskot/kaget.webp"
import kepala from "@/assets/maskot/kepala.webp"
import lindungi from "@/assets/maskot/lindungi.webp"
import pikir from "@/assets/maskot/pikir.webp"
import sedih from "@/assets/maskot/sedih.webp"
import tunggu from "@/assets/maskot/tunggu.webp"
import tunjuk from "@/assets/maskot/tunjuk.webp"
import { cn } from "@/lib/utils"

/** Nama maskot koin di logo. */
export const MASKOT_NAME = "Mana Koinku"

/**
 * Pose maskot dan kapan dipakai (lihat CLAUDE.md, bagian Maskot):
 * halo = menyapa, tunjuk = memberi petunjuk, amati = memperhatikan sesuatu berjalan,
 * pikir = ragu (dipakai setelah menang), sedih = setelah kalah / koin habis,
 * kaget = hasil yang mengejutkan, jelaskan = diskusi, lindungi = orang tua,
 * tunggu = halaman kosong, kepala = ikon kecil.
 */
const POSES = { amati, halo, jelaskan, kaget, kepala, lindungi, pikir, sedih, tunggu, tunjuk }
export type Pose = keyof typeof POSES

/** Logo lengkap (maskot + tulisan navy). Hanya untuk latar terang. */
export function LogoImage({ className }: { className?: string }) {
  return <img src={logoSrc} alt="Ke Mana Koinku?" draggable={false} className={cn("h-12 w-auto select-none", className)} />
}

/**
 * Maskot Mana Koinku. `size` = lebar dalam px. `sticker` memberi tepi putih seperti stiker (gaya roda),
 * supaya garis navy maskot tetap terbaca di atas panel navy.
 * `bob` = gerak naik-turun pelan; otomatis mati bila pengguna memilih kurangi gerak.
 * Ganti pose diberi transisi singkat (pop kecil), bukan efek perayaan.
 */
export function Maskot({
  pose = "amati",
  size = 120,
  sticker,
  bob,
  className,
  alt = "",
}: {
  pose?: Pose
  size?: number
  sticker?: boolean
  bob?: boolean
  className?: string
  alt?: string
}) {
  const img = (
    <AnimatePresence mode="wait" initial={false}>
      <motion.img
        key={pose}
        src={POSES[pose]}
        alt={alt}
        draggable={false}
        className={cn("pointer-events-none block h-auto select-none", sticker && "maskot-sticker")}
        style={{ width: size }}
        initial={{ opacity: 0, scale: 0.9, y: 4 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.1 } }}
        transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
      />
    </AnimatePresence>
  )
  if (!bob) return <span className={cn("inline-block shrink-0", className)}>{img}</span>
  return (
    <motion.span
      className={cn("inline-block shrink-0", className)}
      animate={{ y: [0, -6, 0], rotate: [0, -2, 0] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
    >
      {img}
    </motion.span>
  )
}

/**
 * Maskot dengan balon ucapan. Teks balon berganti dengan animasi singkat (key = teksnya).
 * Pakai aria-live (bukan role=status) supaya tidak bentrok dengan pengumuman hasil roda.
 */
export function MaskotTip({
  children,
  pose = "amati",
  tone = "light",
  size = 96,
  className,
  bob = true,
}: {
  children: ReactNode
  pose?: Pose
  tone?: "light" | "dark"
  size?: number
  className?: string
  bob?: boolean
}) {
  const key = typeof children === "string" ? children : undefined
  return (
    <div className={cn("flex items-end gap-2", className)}>
      <Maskot pose={pose} size={size} sticker={tone === "dark"} bob={bob} />
      <div className="relative min-w-0 flex-1" style={{ marginBottom: Math.round(size * 0.32) }}>
        <span
          aria-hidden
          className={cn(
            "absolute -left-[7px] bottom-5 size-4 rotate-45 rounded-[3px]",
            tone === "dark" ? "bg-white" : "border-b border-l border-white bg-white",
          )}
        />
        <div
          aria-live="polite"
          className={cn(
            "relative rounded-[22px] bg-white px-5 py-3.5 text-[17px] font-semibold leading-[25px] text-navy-900",
            tone === "dark" ? "shadow-[0_12px_30px_-12px_rgb(0_0_0/0.5)]" : "border border-white shadow-[0_14px_32px_-14px_rgb(19_33_63/0.28)]",
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={key}
              className="block"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3, transition: { duration: 0.12 } }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            >
              {children}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
