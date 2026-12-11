import { useMemo, useState } from "react"
import { Check, Download, Pencil, Trash2, MonitorPlay, ArrowRight } from "lucide-react"
import { GuruShell, Card } from "@/components/guru-shell"
import { Button } from "@/components/ui/button"
import { getData, quizStats, uid, update, useData, type Session } from "@/lib/store"
import { navigate } from "@/lib/router"
import { cn, downloadFile, fmtDate, pct } from "@/lib/utils"

const MODES = ["Coba Sendiri", "Percepat Waktu", "Satu Kelas"]

export const openQuiz = (id: string) => {
  location.hash = `/guru/kuis?id=${id}`
  window.scrollTo({ top: 0 })
}

function csvFor(list: Session[]) {
  const n = getData().content.quiz.length
  const head = ["Kelas", "Tanggal", "Mode", "Murid hadir", ...Array.from({ length: n }, (_, i) => `Soal ${i + 1} sebelum`), ...Array.from({ length: n }, (_, i) => `Soal ${i + 1} sesudah`), "Benar sebelum (%)", "Benar sesudah (%)", "Koin ke bandar", "Status"]
  const rows = list.map((s) => {
    const q = quizStats(s)
    return [s.kelas, new Date(s.date).toLocaleDateString("id-ID"), s.modes.join(" + "), s.present, ...s.pre.map((x) => x ?? ""), ...s.post.map((x) => x ?? ""), q.pre == null ? "" : Math.round(q.pre * 100), q.post == null ? "" : Math.round(q.post * 100), s.classRun?.bandar ?? "", s.status]
  })
  return [head, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n")
}

export default function SesiKelas() {
  const all = useData((d) => d.sessions)
  const sessions = useMemo(() => [...all].sort((a, b) => b.date.localeCompare(a.date)), [all])
  const activeId = useData((d) => d.activeSessionId)
  const quizLen = useData((d) => d.content.quiz.length)
  const active = sessions.find((s) => s.id === activeId)
  const [kelas, setKelas] = useState("")
  const [present, setPresent] = useState(28)
  const [modes, setModes] = useState<string[]>(MODES)
  const [confirmDel, setConfirmDel] = useState<string | null>(null)

  function start() {
    const id = uid()
    update((d) => {
      d.sessions.forEach((s) => s.status === "berjalan" && (s.status = "selesai"))
      d.sessions.push({ id, kelas: kelas.trim() || "Tanpa nama", date: new Date().toISOString(), present: Math.max(1, present), modes, status: "berjalan", pre: Array(quizLen).fill(null), post: Array(quizLen).fill(null) })
      d.activeSessionId = id
    })
    openQuiz(id)
  }

  return (
    <GuruShell
      route="/guru/sesi"
      title="Sesi Kelas"
      sub="Jalankan simulasi di layar ini, lalu catat hasilnya."
      actions={sessions.length > 0 && <Button variant="secondary" onClick={() => downloadFile("kemana-koinku-sesi.csv", "﻿" + csvFor(sessions), "text/csv")}><Download size={18} aria-hidden /> Ekspor CSV</Button>}
    >
      {active ? (
        <Card dark className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="eyebrow text-white/72">Sesi berjalan</p>
            <h2 className="mt-1 text-[32px] font-extrabold">Kelas {active.kelas} · {active.present} murid</h2>
            <p className="text-[15px] text-white/72">Isi kuis awal, buka layar murid, lalu isi kuis akhir setelah simulasi.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="dark" onClick={() => openQuiz(active.id)}><Pencil size={18} aria-hidden /> Isi kuis</Button>
            <Button onClick={() => navigate("/")}><MonitorPlay size={20} aria-hidden /> Buka layar murid</Button>
          </div>
        </Card>
      ) : (
        <Card dark className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[24px] font-extrabold">Sesi baru</h2>
            <span className="text-[15px] font-semibold text-white/62">Ikon gembok di layar murid membawa kembali ke panel guru</span>
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <label className="flex flex-col gap-2 text-[15px] font-semibold text-white/75">
              Kelas
              <input value={kelas} onChange={(e) => setKelas(e.target.value)} placeholder="5A" className="glass-chip h-12 w-32 rounded-[14px] px-4 text-[17px] font-semibold text-white placeholder:text-white/40 outline-none focus:border-white/60" />
            </label>
            <label className="flex flex-col gap-2 text-[15px] font-semibold text-white/75">
              Murid hadir
              <input type="number" min={1} max={60} value={present} onChange={(e) => setPresent(Number(e.target.value) || 1)} className="glass-chip h-12 w-32 rounded-[14px] px-4 text-[17px] font-semibold text-white outline-none focus:border-white/60" />
            </label>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-[15px] font-semibold text-white/75">Mode yang dijalankan</legend>
              <div className="flex flex-wrap gap-2">
                {MODES.map((m) => {
                  const on = modes.includes(m)
                  return (
                    <button key={m} role="checkbox" aria-checked={on} onClick={() => setModes(on ? modes.filter((x) => x !== m) : [...modes, m])} className={cn("press flex h-12 items-center gap-2 rounded-[14px] px-4 text-[15px] font-semibold", on ? "bg-white/92 text-navy-900" : "glass-chip text-white")}>
                      {on && <Check size={16} aria-hidden />} {m}
                    </button>
                  )
                })}
              </div>
            </fieldset>
            <div className="flex-1" />
            <Button size="lg" onClick={start} disabled={!modes.length}>Mulai sesi <ArrowRight size={22} aria-hidden /></Button>
          </div>
        </Card>
      )}

      <Card className="flex-1">
        <h2 className="pb-3 text-[24px] font-extrabold">Riwayat sesi</h2>
        {sessions.length === 0 ? (
          <p className="border-t border-navy-200 py-10 text-center text-[17px] text-navy-500">Belum ada sesi. Sesi yang dimulai akan tercatat di sini.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-separate border-spacing-0 text-left">
              <thead>
                <tr className="eyebrow text-navy-500">
                  {["Kelas", "Tanggal", "Mode", "Murid", "Benar sebelum", "Benar sesudah", "Status", ""].map((h, i) => (
                    <th key={i} className={cn("bg-navy-50 px-3 py-2.5 font-bold", i === 0 && "rounded-l-xl", i === 7 && "rounded-r-xl")}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-[16px]">
                {sessions.map((s) => {
                  const q = quizStats(s)
                  return (
                    <tr key={s.id} className="[&>td]:border-t [&>td]:border-navy-200 [&>td]:px-3 [&>td]:py-3">
                      <td className="font-semibold">Kelas {s.kelas}</td>
                      <td>{fmtDate(s.date)}</td>
                      <td>{s.modes.length === 3 ? "Tiga mode" : s.modes.join(", ")}</td>
                      <td className="tabular">{s.present}</td>
                      <td className="tabular">{q.pre == null ? "—" : pct(q.pre)}</td>
                      <td className="tabular font-semibold text-clay-600">{q.post == null ? "—" : pct(q.post)}</td>
                      <td>
                        <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[15px] font-semibold", s.status === "selesai" ? "bg-navy-50" : "bg-clay-100 text-clay-600")}>
                          {s.status === "selesai" && <Check size={14} aria-hidden />} {s.status === "selesai" ? "Selesai" : s.status === "berjalan" ? "Berjalan" : "Draf"}
                        </span>
                      </td>
                      <td>
                        <div className="flex justify-end gap-2">
                          <IconBtn label={`Isi kuis Kelas ${s.kelas}`} onClick={() => openQuiz(s.id)}><Pencil size={16} aria-hidden /></IconBtn>
                          <IconBtn label={`Unduh CSV Kelas ${s.kelas}`} onClick={() => downloadFile(`sesi-${s.kelas}.csv`, "﻿" + csvFor([s]), "text/csv")}><Download size={16} aria-hidden /></IconBtn>
                          {confirmDel === s.id ? (
                            <Button size="sm" variant="danger" onClick={() => { update((d) => { d.sessions = d.sessions.filter((x) => x.id !== s.id); if (d.activeSessionId === s.id) d.activeSessionId = null }); setConfirmDel(null) }}>Hapus?</Button>
                          ) : (
                            <IconBtn label={`Hapus sesi Kelas ${s.kelas}`} onClick={() => setConfirmDel(s.id)}><Trash2 size={16} aria-hidden /></IconBtn>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </GuruShell>
  )
}

const IconBtn = ({ children, label, onClick }: { children: React.ReactNode; label: string; onClick: () => void }) => (
  <button onClick={onClick} aria-label={label} title={label} className="press grid size-10 place-items-center rounded-[10px] border border-navy-200 bg-white/70">{children}</button>
)
