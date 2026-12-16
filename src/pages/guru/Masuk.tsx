import { useEffect, useState } from "react"
import { Delete } from "lucide-react"
import { Logo } from "@/components/student-shell"
import { Button } from "@/components/ui/button"
import { getData, setUnlocked } from "@/lib/store"
import { navigate } from "@/lib/router"
import { cn } from "@/lib/utils"

export default function Masuk() {
  const [pin, setPin] = useState("")
  const [error, setError] = useState(false)
  const isDefault = getData().pin === "1234"

  const press = (k: string) => {
    setError(false)
    setPin((p) => (k === "del" ? p.slice(0, -1) : p.length < 4 ? p + k : p))
  }

  useEffect(() => {
    if (pin.length !== 4) return
    if (pin === getData().pin) {
      setUnlocked(true)
      navigate("/guru/dasbor")
    } else {
      setError(true)
      const t = setTimeout(() => setPin(""), 450)
      return () => clearTimeout(t)
    }
  }, [pin])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) press(e.key)
      if (e.key === "Backspace") press("del")
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="glass flex w-[460px] max-w-full flex-col items-center gap-6 rounded-[24px] bg-white/78 px-11 pb-10 pt-11">
        <Logo large />
        <div className="text-center">
          <h1 className="text-[40px] font-extrabold">Masuk mode guru</h1>
          <p className="mt-2 text-[17px] leading-[26px] text-navy-500">Masukkan PIN 4 angka. PIN menjaga pengaturan supaya tidak diubah murid.</p>
        </div>
        <div className={cn("flex gap-4", error && "shake")} aria-live="polite" aria-label={`${pin.length} dari 4 angka`}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={cn("size-[18px] rounded-full border-2 transition-colors duration-150", i < pin.length ? (error ? "border-clay-500 bg-clay-500" : "border-navy-900 bg-navy-900") : "border-navy-200")} />
          ))}
        </div>
        {error && <p className="-mt-3 text-[15px] font-semibold text-clay-600">PIN salah. Coba lagi.</p>}
        <div className="grid grid-cols-3 gap-3">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].map((k, i) =>
            k ? (
              <button key={i} onClick={() => press(k)} className="glass press grid h-16 w-24 place-items-center rounded-[18px] bg-white/70 font-display text-[24px] font-extrabold" aria-label={k === "del" ? "Hapus" : k}>
                {k === "del" ? <Delete size={22} aria-hidden /> : k}
              </button>
            ) : (
              <span key={i} />
            ),
          )}
        </div>
        <Button variant="secondary" onClick={() => navigate("/")}>Kembali ke layar murid</Button>
        {isDefault && <p className="text-[15px] font-semibold text-navy-500">PIN awal: 1234. Ganti di menu Pengaturan.</p>}
      </div>
    </main>
  )
}
