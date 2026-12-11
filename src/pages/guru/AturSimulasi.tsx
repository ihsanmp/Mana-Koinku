import { useState } from "react"
import { Minus, Plus, Check } from "lucide-react"
import { GuruShell, Card } from "@/components/guru-shell"
import { Wheel } from "@/components/wheel"
import { Button } from "@/components/ui/button"
import { DEFAULT_SETTINGS, update, useData, type Settings } from "@/lib/store"
import { expectedLossPerSpin, ruinProbability } from "@/lib/sim"
import { cn, pct } from "@/lib/utils"

export default function AturSimulasi() {
  const saved = useData((d) => d.settings)
  const [s, setS] = useState<Settings>(saved)
  const [flash, setFlash] = useState(false)
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((x) => ({ ...x, [k]: v }))
  const dirty = JSON.stringify(s) !== JSON.stringify(saved)

  const save = () => {
    update((d) => void (d.settings = s))
    setFlash(true)
    setTimeout(() => setFlash(false), 1600)
  }

  return (
    <GuruShell
      route="/guru/atur"
      title="Atur Simulasi"
      sub="Aturan ini dipakai di ketiga mode murid."
      actions={
        <>
          <Button variant="secondary" onClick={() => setS({ ...DEFAULT_SETTINGS })}>Kembalikan bawaan</Button>
          <Button onClick={save} disabled={!dirty && !flash}>{flash ? <><Check size={20} aria-hidden /> Tersimpan</> : "Simpan"}</Button>
        </>
      }
    >
      <div className="grid flex-1 gap-5 xl:grid-cols-[1fr_380px]">
        <Card className="divide-y divide-navy-200 py-2">
          <Row label="Peluang menang tiap putaran" help="Maksimal 50%: di gim taruhan sungguhan, peluang selalu berpihak ke bandar.">
            <input
              type="range"
              min={30}
              max={50}
              step={5}
              value={Math.round(s.pWin * 100)}
              onChange={(e) => set("pWin", Number(e.target.value) / 100)}
              className="h-2 flex-1 cursor-pointer accent-[#C2643F]"
              aria-label="Peluang menang"
            />
            <Box>{pct(s.pWin)}</Box>
          </Row>
          <Row label="Modal awal tiap pemain" help="Dalam koin.">
            <Stepper value={s.start} step={10} min={20} max={500} onChange={(v) => set("start", v)} />
          </Row>
          <Row label="Taruhan tiap putaran">
            <Segments options={[5, 10, 20, 50]} value={s.bet} onChange={(v) => set("bet", v)} />
          </Row>
          <Row label="Putaran di Percepat Waktu">
            <Segments options={[50, 100, 200, 500]} value={s.rounds} onChange={(v) => set("rounds", v)} />
          </Row>
          <Row label="Putaran di Satu Kelas">
            <Segments options={[50, 100, 200]} value={s.classRounds} onChange={(v) => set("classRounds", v)} />
          </Row>
          <Row label="Murid virtual di Satu Kelas" help="Saat sesi berjalan, jumlahnya mengikuti murid hadir.">
            <Stepper value={s.classSize} step={1} min={10} max={40} onChange={(v) => set("classSize", v)} />
          </Row>
          <Row label="Nilai 1 koin" help="Dipakai layar Hasil untuk menghitung rupiah.">
            <label className="glass flex h-11 items-center gap-1 rounded-[14px] bg-white/75 px-4">
              <span className="font-display text-[20px] font-extrabold">Rp</span>
              <input
                type="number"
                min={100}
                step={100}
                value={s.coinValue}
                onChange={(e) => set("coinValue", Math.max(0, Number(e.target.value) || 0))}
                className="w-24 bg-transparent font-display text-[20px] font-extrabold outline-none"
                aria-label="Nilai satu koin dalam rupiah"
              />
            </label>
          </Row>
          <Row label="Tampilkan peluang asli di roda" help="Keterangan jumlah kotak menang dan kalah di bawah roda.">
            <Toggle on={s.showOdds} onChange={(v) => set("showOdds", v)} label="Tampilkan peluang asli" />
          </Row>
        </Card>
        <Card dark className="flex flex-col items-center gap-4">
          <div className="flex w-full justify-between">
            <h2 className="text-[24px] font-extrabold">Pratinjau</h2>
            <span className="text-[15px] font-semibold text-white/62">{dirty ? "Belum disimpan" : "Sesuai yang dipakai"}</span>
          </div>
          <Wheel size={230} pWin={s.pWin} />
          {[
            ["Peluang kalah", pct(1 - s.pWin), true],
            ["Rata-rata rugi per putaran", `${(Math.round(expectedLossPerSpin(s) * 10) / 10).toLocaleString("id-ID")} koin`, false],
            [`Bangkrut setelah ${s.rounds} putaran`, pct(ruinProbability(s, s.rounds)), true],
          ].map(([l, v, c]) => (
            <div key={l as string} className="flex w-full items-center justify-between border-t border-white/14 py-3">
              <span className="text-[15px] font-semibold text-white/78">{l}</span>
              <span className={cn("font-display text-[24px] font-extrabold tabular", c ? "text-clay-500" : "text-white")}>{v}</span>
            </div>
          ))}
        </Card>
      </div>
    </GuruShell>
  )
}

function Row({ label, help, children }: { label: string; help?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-6 py-4">
      <div className="w-[300px]">
        <div className="text-[15px] font-semibold">{label}</div>
        {help && <div className="mt-1 text-[15px] text-navy-500">{help}</div>}
      </div>
      <div className="flex min-w-[260px] flex-1 items-center justify-end gap-4">{children}</div>
    </div>
  )
}
const Box = ({ children }: { children: React.ReactNode }) => (
  <span className="glass grid h-11 min-w-[84px] place-items-center rounded-[14px] bg-white/75 px-4 font-display text-[22px] font-extrabold tabular">{children}</span>
)
function Stepper({ value, step, min, max, onChange }: { value: number; step: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-2.5">
      <button className="glass press grid size-11 place-items-center rounded-[14px] bg-white/75" onClick={() => onChange(Math.max(min, value - step))} aria-label="Kurangi"><Minus size={18} aria-hidden /></button>
      <Box>{value}</Box>
      <button className="glass press grid size-11 place-items-center rounded-[14px] bg-white/75" onClick={() => onChange(Math.min(max, value + step))} aria-label="Tambah"><Plus size={18} aria-hidden /></button>
    </div>
  )
}
function Segments({ options, value, onChange }: { options: number[]; value: number; onChange: (v: number) => void }) {
  return (
    <div className="glass flex gap-1 rounded-[14px] p-1" role="radiogroup">
      {options.map((o) => (
        <button key={o} role="radio" aria-checked={o === value} onClick={() => onChange(o)} className={cn("press h-[38px] min-w-[52px] rounded-[10px] px-4 text-[15px] font-semibold", o === value ? "bg-navy-900 text-white" : "")}>
          {o}
        </button>
      ))}
    </div>
  )
}
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cn("relative h-[30px] w-[52px] rounded-full transition-colors duration-200", on ? "bg-navy-900" : "bg-navy-200")}>
      <span className={cn("absolute top-[3px] size-6 rounded-full bg-white shadow transition-[left] duration-200", on ? "left-[25px]" : "left-[3px]")} />
    </button>
  )
}
