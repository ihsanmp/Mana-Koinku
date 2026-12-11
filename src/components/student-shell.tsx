import { Home, RotateCw, FastForward, Users, TrendingDown, ShieldCheck, Lock, Coins } from "lucide-react"
import { LiquidNavbar, type LiquidNavItem } from "@/components/ui/liquid-glass-navbar"
import { navigate } from "@/lib/router"
import { useData } from "@/lib/store"
import type { ReactNode } from "react"

export const STUDENT_ROUTES = ["/", "/coba", "/waktu", "/kelas", "/hasil", "/ortu"]

const ico = (I: typeof Home) => <I size={18} strokeWidth={1.9} aria-hidden />
const ITEMS: LiquidNavItem[] = [
  { label: "Beranda", href: "#/", icon: ico(Home), fx: "glow" },
  { label: "Coba Sendiri", href: "#/coba", icon: ico(RotateCw), fx: "spin" },
  { label: "Percepat Waktu", href: "#/waktu", icon: ico(FastForward), fx: "pop" },
  { label: "Satu Kelas", href: "#/kelas", icon: ico(Users), fx: "wave" },
  { label: "Hasil", href: "#/hasil", icon: ico(TrendingDown), fx: "drop" },
  { label: "Untuk Orang Tua", href: "#/ortu", icon: ico(ShieldCheck), fx: "pop" },
]

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <span className="grid size-10 place-items-center rounded-full bg-clay-500 shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]">
        <Coins size={22} color="white" strokeWidth={2} aria-hidden />
      </span>
      <span className={`whitespace-nowrap font-display text-[22px] font-black tracking-[-0.02em] max-sm:hidden ${onDark ? "text-white" : "text-navy-900"}`}>Ke Mana Koinku?</span>
    </span>
  )
}

export function StudentShell({ route, children }: { route: string; children: ReactNode }) {
  const active = Math.max(0, STUDENT_ROUTES.indexOf(route))
  const session = useData((d) => d.sessions.find((s) => s.id === d.activeSessionId) ?? null)
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="no-print sticky top-0 z-30 grid grid-cols-[1fr_auto] lg:grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 py-4 xl:px-20">
        <a href="#/" aria-label="Ke Mana Koinku? beranda" className="justify-self-start rounded-full">
          <Logo />
        </a>
        <div className="max-lg:hidden">
          <LiquidNavbar items={ITEMS} active={active} tone="light" />
        </div>
        <div className="flex items-center gap-3 justify-self-end">
          {session && (
            <span className="glass hidden items-center gap-2 rounded-full px-4 py-2 text-[14px] font-semibold md:flex">
              <span className="size-2 rounded-full bg-clay-500" /> Sesi {session.kelas}
            </span>
          )}
          <button
            onClick={() => navigate("/guru")}
            className="glass press grid size-11 place-items-center rounded-full"
            aria-label="Masuk mode guru"
            title="Mode guru"
          >
            <Lock size={18} aria-hidden />
          </button>
        </div>
      </header>
      {/* Navigasi ringkas untuk layar sempit */}
      <div className="no-print px-4 pb-2 lg:hidden">
        <LiquidNavbar items={ITEMS} active={active} compact tone="light" />
      </div>
      <div className="flex-1">{children}</div>
    </div>
  )
}
