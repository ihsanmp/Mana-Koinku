import { useEffect, useState } from "react"
import { ArrowRight, Check, MonitorPlay, Minus, Plus, Printer, Presentation } from "lucide-react"
import { GuruShell, Card } from "@/components/guru-shell"
import { Button } from "@/components/ui/button"
import { quizStats, update, useData } from "@/lib/store"
import { navigate } from "@/lib/router"
import { cn, fmtDateLong, num, pct } from "@/lib/utils"

const readId = () => new URLSearchParams(location.hash.split("?")[1] ?? "").get("id")

export default function Kuis() {
  const sessions = useData((d) => d.sessions)
  const quiz = useData((d) => d.content.quiz)
  const target = useData((d) => d.target)
  const activeId = useData((d) => d.activeSessionId)
  const [id, setId] = useState<string | null>(readId())

  useEffect(() => {
    const on = () => setId(readId())
    window.addEventListener("hashchange", on)
    return () => window.removeEventListener("hashchange", on)
  }, [])

  const sorted = [...sessions].sort((a, b) => b.date.localeCompare(a.date))
  const s = sessions.find((x) => x.id === id) ?? sessions.find((x) => x.id === activeId) ?? sorted[0]

  if (!s) {
    return (
      <GuruShell route="/guru/kuis" title="Kuis & Indikator">
        <Card className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <Presentation size={36} className="text-navy-500" aria-hidden />
          <p className="max-w-[460px] text-[17px] text-navy-500">Kuis dicatat per sesi. Mulai sesi dulu, lalu isi jumlah murid yang menjawab benar sebelum dan sesudah simulasi.</p>
          <Button onClick={() => navigate("/guru/sesi")}>Buka Sesi Kelas <ArrowRight size={20} aria-hidden /></Button>
        </Card>
      </GuruShell>
    )
  }

  const n = s.present
  const setVal = (k: "pre" | "post", i: number, v: number | null) =>
    update((d) => {
      const ses = d.sessions.find((x) => x.id === s.id)!
      while (ses[k].length < quiz.length) ses[k].push(null)
      ses[k][i] = v == null ? null : Math.max(0, Math.min(n, v))
    })
  const q = quizStats(s)
  const reached = q.post != null && q.post * 100 >= target
  const gains = quiz.map((_, i) => (s.pre[i] != null && s.post[i] != null ? ((s.post[i]! - s.pre[i]!) / n) : null))
  const bestGain = gains.reduce<number | null>((b, g, i) => (g != null && (b == null || g > gains[b]!) ? i : b), null)
  const posts = quiz.map((_, i) => (s.post[i] != null ? s.post[i]! / n : null))
  const weakest = posts.reduce<number | null>((b, p, i) => (p != null && (b == null || p < posts[b]!) ? i : b), null)
  const isActive = s.id === activeId

  return (
    <GuruShell
      route="/guru/kuis"
      title="Kuis & Indikator"
      sub={`Kelas ${s.kelas} · ${fmtDateLong(s.date)} · ${n} murid`}
      actions={
        <>
          <label className="glass flex h-12 items-center gap-2 rounded-2xl px-3 text-[15px] font-semibold">
            <span className="sr-only">Pilih sesi</span>
            <select value={s.id} onChange={(e) => (location.hash = `/guru/kuis?id=${e.target.value}`)} className="bg-transparent outline-none">
              {sorted.map((x) => (
                <option key={x.id} value={x.id}>Kelas {x.kelas} · {new Date(x.date).toLocaleDateString("id-ID")}</option>
              ))}
            </select>
          </label>
          <Button onClick={() => window.print()}><Printer size={18} aria-hidden /> Ekspor laporan</Button>
        </>
      }
    >
      <div className="print-only mb-4">
        <h1 className="text-[28px] font-extrabold">Laporan Ke Mana Koinku? · Kelas {s.kelas}</h1>
        <p>{fmtDateLong(s.date)} · {n} murid · mode: {s.modes.join(", ")}</p>
      </div>
      <div className="grid flex-1 gap-5 xl:grid-cols-[1fr_380px]">
        <Card className="flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[24px] font-extrabold">Jawaban benar per pertanyaan</h2>
            <div className="flex gap-4 text-[15px] font-semibold text-navy-500">
              <span className="flex items-center gap-2"><span className="size-3 rounded-sm bg-navy-200" />Sebelum</span>
              <span className="flex items-center gap-2"><span className="size-3 rounded-sm bg-clay-500" />Sesudah</span>
            </div>
          </div>
          <p className="mt-1 text-[15px] text-navy-500">Isi jumlah murid yang menjawab benar, misalnya lewat angkat tangan, sebelum dan sesudah simulasi.</p>
          <ol className="mt-2">
            {quiz.map((item, i) => (
              <li key={i} className="flex items-center gap-5 border-t border-navy-200 py-3.5 first:border-t-0">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-navy-900 text-[15px] font-semibold text-white">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[17px] leading-[24px]">{item.q}</p>
                  <div className="mt-2 space-y-1">
                    {(["pre", "post"] as const).map((k) => {
                      const v = s[k][i]
                      const p = v == null ? 0 : v / n
                      return (
                        <div key={k} className="flex items-center gap-2.5">
                          <div className="h-2 flex-1 overflow-hidden rounded bg-navy-50">
                            <div className={cn("h-full rounded transition-[width] duration-300", k === "pre" ? "bg-navy-200" : "bg-clay-500")} style={{ width: `${p * 100}%` }} />
                          </div>
                          <span className="w-10 text-right text-[15px] font-semibold tabular">{v == null ? "–" : pct(p)}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
                {(["pre", "post"] as const).map((k) => (
                  <Counter key={k} label={k === "pre" ? "Sebelum" : "Sesudah"} value={s[k][i]} max={n} accent={k === "post"} onChange={(v) => setVal(k, i, v)} />
                ))}
              </li>
            ))}
          </ol>
        </Card>
        <Card dark className="flex flex-col gap-5">
          <p className="eyebrow text-white/70">Indikator keberhasilan</p>
          <div className="flex items-center gap-3.5">
            <span className="font-display text-[56px] font-black leading-none text-white/55 tabular">{q.pre == null ? "–" : pct(q.pre)}</span>
            <ArrowRight size={28} className="text-white/80" aria-hidden />
            <span className="font-display text-[56px] font-black leading-none text-clay-500 tabular">{q.post == null ? "–" : pct(q.post)}</span>
          </div>
          <p className="text-[17px] leading-[26px] text-white/80">Rata-rata murid yang menjawab benar, sebelum dan sesudah simulasi.</p>
          <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3.5">
            <span className={cn("grid size-8 shrink-0 place-items-center rounded-full", reached ? "bg-clay-500" : "bg-white/20")}>
              <Check size={16} aria-hidden />
            </span>
            <div>
              <div className="text-[15px] font-semibold">{q.post == null ? "Menunggu kuis akhir" : reached ? "Target tercapai" : "Target belum tercapai"}</div>
              <div className="text-[15px] text-white/70">Minimal {target}% murid menjawab benar setelah simulasi.</div>
            </div>
          </div>
          <div className="h-px bg-white/14" />
          {[
            ["Naik paling besar", bestGain == null ? "–" : `Soal ${bestGain + 1} · +${Math.round(gains[bestGain]! * 100)} poin`],
            ["Perlu diulang", weakest == null ? "–" : `Soal ${weakest + 1} · ${pct(posts[weakest]!)}`],
            ["Koin ke bandar (Satu Kelas)", s.classRun ? `${num(s.classRun.bandar)} koin` : "Belum dijalankan"],
          ].map(([l, v]) => (
            <div key={l} className="flex justify-between gap-3 text-[15px]">
              <span className="text-white/72">{l}</span>
              <span className="text-right font-semibold">{v}</span>
            </div>
          ))}
          <div className="flex-1" />
          <div className="no-print flex flex-col gap-3">
            {isActive && (
              <>
                <Button variant="dark" onClick={() => navigate("/")}><MonitorPlay size={20} aria-hidden /> Buka layar murid</Button>
                <Button onClick={() => update((d) => { const x = d.sessions.find((y) => y.id === s.id)!; x.status = "selesai"; d.activeSessionId = null })}>
                  Selesaikan sesi
                </Button>
              </>
            )}
            <p className="text-[15px] text-white/60">Target diubah di Pengaturan. "Ekspor laporan" membuka jendela cetak; pilih "Simpan sebagai PDF".</p>
          </div>
        </Card>
      </div>
    </GuruShell>
  )
}

function Counter({ label, value, max, accent, onChange }: { label: string; value: number | null; max: number; accent?: boolean; onChange: (v: number | null) => void }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="eyebrow text-navy-500">{label}</span>
      <div className="glass flex h-11 items-center rounded-[12px] bg-white/85">
        <button className="press grid h-full w-8 place-items-center" aria-label={`Kurangi ${label}`} onClick={() => onChange(Math.max(0, (value ?? 0) - 1))}><Minus size={14} aria-hidden /></button>
        <input
          inputMode="numeric"
          value={value ?? ""}
          placeholder="–"
          onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value.replace(/\D/g, "")))}
          className={cn("w-9 bg-transparent text-center font-display text-[22px] font-extrabold outline-none tabular", accent && "text-clay-600")}
          aria-label={`${label}, dari ${max} murid`}
        />
        <span className="pr-1 text-[13px] font-semibold text-navy-500">/{max}</span>
        <button className="press grid h-full w-8 place-items-center" aria-label={`Tambah ${label}`} onClick={() => onChange(Math.min(max, (value ?? 0) + 1))}><Plus size={14} aria-hidden /></button>
      </div>
    </div>
  )
}
