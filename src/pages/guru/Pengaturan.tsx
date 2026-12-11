import { useRef, useState } from "react"
import { Download, Upload, KeyRound, Target, TriangleAlert, Check } from "lucide-react"
import { GuruShell, Card } from "@/components/guru-shell"
import { Button } from "@/components/ui/button"
import { exportJSON, getData, importJSON, resetAll, setUnlocked, update, useData } from "@/lib/store"
import { navigate } from "@/lib/router"
import { downloadFile } from "@/lib/utils"

export default function Pengaturan() {
  const target = useData((d) => d.target)
  const count = useData((d) => d.sessions.length)
  const [oldPin, setOldPin] = useState("")
  const [newPin, setNewPin] = useState("")
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const file = useRef<HTMLInputElement>(null)

  const changePin = () => {
    if (oldPin !== getData().pin) return setMsg({ ok: false, text: "PIN lama tidak cocok." })
    if (!/^\d{4}$/.test(newPin)) return setMsg({ ok: false, text: "PIN baru harus 4 angka." })
    update((d) => void (d.pin = newPin))
    setOldPin("")
    setNewPin("")
    setMsg({ ok: true, text: "PIN berhasil diganti." })
  }
  const pinInput = "glass h-12 w-40 rounded-[14px] bg-white/80 px-4 font-display text-[22px] font-extrabold tracking-[0.3em] outline-none"

  return (
    <GuruShell route="/guru/pengaturan" title="Pengaturan" sub="PIN guru, target indikator, dan cadangan data.">
      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="flex flex-col gap-4">
          <h2 className="flex items-center gap-2.5 text-[24px] font-extrabold"><KeyRound size={22} aria-hidden /> Ganti PIN guru</h2>
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1.5 text-[15px] font-semibold">PIN lama<input type="password" inputMode="numeric" maxLength={4} value={oldPin} onChange={(e) => setOldPin(e.target.value.replace(/\D/g, ""))} className={pinInput} /></label>
            <label className="flex flex-col gap-1.5 text-[15px] font-semibold">PIN baru<input type="password" inputMode="numeric" maxLength={4} value={newPin} onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))} className={pinInput} /></label>
            <Button onClick={changePin}>Simpan PIN</Button>
          </div>
          {msg && <p className={msg.ok ? "flex items-center gap-2 text-[15px] font-semibold" : "text-[15px] font-semibold text-clay-600"}>{msg.ok && <Check size={16} aria-hidden />}{msg.text}</p>}
        </Card>
        <Card className="flex flex-col gap-4">
          <h2 className="flex items-center gap-2.5 text-[24px] font-extrabold"><Target size={22} aria-hidden /> Target indikator keberhasilan</h2>
          <p className="text-[15px] text-navy-500">Persentase minimal murid yang menjawab benar setelah simulasi.</p>
          <div className="flex items-center gap-4">
            <input type="range" min={50} max={100} step={5} value={target} onChange={(e) => update((d) => void (d.target = Number(e.target.value)))} className="h-2 flex-1 accent-[#C2643F]" aria-label="Target" />
            <span className="glass grid h-11 min-w-[84px] place-items-center rounded-[14px] bg-white/75 font-display text-[22px] font-extrabold">{target}%</span>
          </div>
        </Card>
        <Card className="flex flex-col gap-4">
          <h2 className="text-[24px] font-extrabold">Cadangan data</h2>
          <p className="text-[15px] text-navy-500">Semua data ({count} sesi) hanya tersimpan di browser laptop ini. Cadangkan ke file supaya aman, atau pindahkan ke laptop lain.</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => downloadFile(`kemana-koinku-cadangan-${new Date().toISOString().slice(0, 10)}.json`, exportJSON(), "application/json")}><Download size={18} aria-hidden /> Cadangkan ke file</Button>
            <Button variant="secondary" onClick={() => file.current?.click()}><Upload size={18} aria-hidden /> Pulihkan dari file</Button>
            <input
              ref={file}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                try {
                  importJSON(await f.text())
                  setMsg({ ok: true, text: "Data berhasil dipulihkan." })
                } catch (err) {
                  setMsg({ ok: false, text: (err as Error).message || "File tidak bisa dibaca." })
                }
                e.target.value = ""
              }}
            />
          </div>
        </Card>
        <Card className="flex flex-col gap-4">
          <h2 className="flex items-center gap-2.5 text-[24px] font-extrabold"><TriangleAlert size={22} className="text-clay-600" aria-hidden /> Hapus semua data</h2>
          <p className="text-[15px] text-navy-500">Menghapus sesi, hasil kuis, konten, dan pengaturan di laptop ini. PIN kembali ke 1234. Tidak bisa dibatalkan.</p>
          {confirmReset ? (
            <div className="flex flex-wrap gap-3">
              <Button variant="danger" onClick={() => { resetAll(); setUnlocked(false); navigate("/guru") }}>Ya, hapus semuanya</Button>
              <Button variant="secondary" onClick={() => setConfirmReset(false)}>Batal</Button>
            </div>
          ) : (
            <Button variant="danger" className="self-start" onClick={() => setConfirmReset(true)}>Hapus semua data</Button>
          )}
        </Card>
      </div>
    </GuruShell>
  )
}
