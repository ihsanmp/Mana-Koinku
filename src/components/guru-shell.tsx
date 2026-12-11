import { LayoutDashboard, SlidersHorizontal, Presentation, ClipboardCheck, FileText, Settings, LogOut, Lock, Coins, MonitorPlay } from "lucide-react"
import type { ReactNode } from "react"
import { motion } from "motion/react"
import { navigate } from "@/lib/router"
import { setUnlocked } from "@/lib/store"
import { cn } from "@/lib/utils"

const MAIN = [
  { to: "/guru/dasbor", label: "Dasbor", icon: LayoutDashboard },
  { to: "/guru/atur", label: "Atur Simulasi", icon: SlidersHorizontal },
  { to: "/guru/sesi", label: "Sesi Kelas", icon: Presentation },
  { to: "/guru/kuis", label: "Kuis & Indikator", icon: ClipboardCheck },
  { to: "/guru/konten", label: "Konten Kelas", icon: FileText },
]

function Item({ to, label, icon: Icon, active, onClick }: { to?: string; label: string; icon: typeof Lock; active?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick ?? (() => to && navigate(to))}
      aria-current={active ? "page" : undefined}
      className={cn("press relative flex h-[46px] w-full items-center gap-3 rounded-[14px] px-3.5 text-left text-[15px]", active ? "font-semibold text-navy-900" : "font-medium text-white/80 hover:bg-white/8")}
    >
      {active && (
        <motion.span
          layoutId="side-drop"
          transition={{ type: "spring", duration: 0.45, bounce: 0.18 }}
          className="absolute inset-0 rounded-[14px] border border-white bg-[linear-gradient(180deg,rgb(255_255_255/0.98),rgb(255_255_255/0.86))] shadow-[0_8px_20px_-8px_rgb(0_0_0/0.35),inset_0_-2px_6px_rgb(194_100_63/0.16)]"
        />
      )}
      <Icon size={20} className="relative" aria-hidden />
      <span className="relative">{label}</span>
    </button>
  )
}

export function GuruShell({ route, title, sub, actions, children }: { route: string; title: string; sub?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh gap-9 p-5 pr-10">
      <aside className="glass-dark no-print sticky top-5 flex h-[calc(100dvh-40px)] w-[248px] shrink-0 flex-col gap-1.5 rounded-[28px] px-4 pb-5 pt-6">
        <div className="mb-5 flex items-center gap-2.5 pl-1.5">
          <span className="grid size-9 place-items-center rounded-full bg-clay-500"><Coins size={20} color="white" aria-hidden /></span>
          <span>
            <span className="block font-display text-[17px] font-black text-white">Ke Mana Koinku?</span>
            <span className="block text-[12px] font-medium text-white/62">Panel guru</span>
          </span>
        </div>
        {MAIN.map((m) => (
          <Item key={m.to} {...m} active={route === m.to} />
        ))}
        <div className="flex-1" />
        <Item label="Layar murid" icon={MonitorPlay} onClick={() => navigate("/")} />
        <div className="my-1 h-px bg-white/14" />
        <Item to="/guru/pengaturan" label="Pengaturan" icon={Settings} active={route === "/guru/pengaturan"} />
        <Item
          label="Keluar"
          icon={LogOut}
          onClick={() => {
            setUnlocked(false)
            navigate("/guru")
          }}
        />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col gap-6 pt-3">
        <div className="no-print flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[40px] font-extrabold leading-[1.15]">{title}</h1>
            {sub && <p className="text-[17px] text-navy-500">{sub}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="glass flex items-center gap-2 rounded-full px-4 py-2.5 text-[15px] font-semibold">
              <Lock size={16} aria-hidden /> Tersimpan di laptop ini
            </span>
            {actions}
          </div>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Card({ children, className, dark }: { children: ReactNode; className?: string; dark?: boolean }) {
  return <section className={cn(dark ? "glass-dark" : "glass", "rounded-[24px] p-7", className)}>{children}</section>
}
