import { Download } from "lucide-react"
import { Maskot } from "@/components/maskot"
import { GuruShell, Card } from "@/components/guru-shell"
import { Stat } from "@/components/stat"
import { Button } from "@/components/ui/button"
import { exportJSON, quizStats, useData } from "@/lib/store"
import { navigate } from "@/lib/router"
import { downloadFile, fmtDate, fmtDateLong, num, pct } from "@/lib/utils"

export default function Dasbor() {
  const sessions = useData((d) => d.sessions)
  const done = sessions.filter((s) => s.status !== "draf")
  const withQuiz = done.map((s) => ({ s, q: quizStats(s) })).filter((x) => x.q.pre != null && x.q.post != null)
  const students = done.reduce((a, s) => a + s.present, 0)
  const wavg = (k: "pre" | "post") => {
    const tot = withQuiz.reduce((a, x) => a + x.s.present, 0)
    return tot ? withQuiz.reduce((a, x) => a + (x.q[k] as number) * x.s.present, 0) / tot : null
  }
  const pre = wavg("pre"), post = wavg("post")
  const chart = withQuiz.slice(0, 6).reverse()
  const recent = [...sessions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)

  return (
    <GuruShell
      route="/guru/dasbor"
      title="Dasbor"
      sub={fmtDateLong(new Date().toISOString())}
      actions={<Button onClick={() => navigate("/guru/sesi")}>Mulai sesi baru</Button>}
    >
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <Stat label="Sesi tercatat" value={num(done.length)} note={done.length ? `${new Set(done.map((s) => s.kelas)).size} kelas` : "Belum ada sesi"} />
        <Stat label="Murid ikut" value={num(students)} note="Jumlah murid hadir" />
        <Stat label="Benar sebelum simulasi" value={pre == null ? "–" : pct(pre)} note="Rata-rata kuis awal" />
        <Stat accent label="Benar sesudah simulasi" value={post == null ? "–" : pct(post)} note={pre != null && post != null ? `Naik ${Math.round((post - pre) * 100)} poin` : "Isi kuis di menu Kuis"} />
      </div>
      <div className="grid flex-1 gap-5 xl:grid-cols-[1fr_400px]">
        <Card dark className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[24px] font-extrabold">Jawaban benar per kelas</h2>
            <div className="flex gap-4 text-[15px] font-semibold text-white/80">
              <span className="flex items-center gap-2"><span className="size-3.5 rounded bg-white/32" />Sebelum</span>
              <span className="flex items-center gap-2"><span className="size-3.5 rounded bg-clay-500" />Sesudah</span>
            </div>
          </div>
          {chart.length ? (
            <div className="flex min-h-[320px] flex-1 items-end justify-around gap-6 pt-4">
              {chart.map(({ s, q }) => (
                <div key={s.id} className="flex flex-col items-center gap-3">
                  <div className="flex items-end gap-2.5">
                    {[q.pre as number, q.post as number].map((v, i) => (
                      <div key={i} className="flex flex-col items-center gap-2">
                        <span className="text-[15px] font-semibold text-white/90">{pct(v)}</span>
                        <div className={i ? "w-11 rounded-t-[10px] rounded-b bg-clay-500" : "w-11 rounded-t-[10px] rounded-b bg-white/32"} style={{ height: Math.max(6, v * 280) }} />
                      </div>
                    ))}
                  </div>
                  <span className="text-[15px] font-semibold text-white/80">Kelas {s.kelas}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid flex-1 place-items-center py-16 text-center text-[17px] text-white/72">
              Grafik muncul setelah kuis sebelum dan sesudah diisi untuk satu sesi.
            </div>
          )}
        </Card>
        <Card className="flex flex-col">
          <div className="flex items-center justify-between pb-3">
            <h2 className="text-[24px] font-extrabold">Sesi terakhir</h2>
            <button onClick={() => navigate("/guru/sesi")} className="text-[15px] font-semibold text-clay-600 hover:underline">Lihat semua</button>
          </div>
          {recent.length ? (
            recent.map((s) => {
              const q = quizStats(s)
              return (
                <div key={s.id} className="flex items-center gap-3.5 border-t border-navy-200 py-3.5">
                  <span className="grid size-11 place-items-center rounded-[14px] bg-navy-900 text-[15px] font-semibold text-white">{s.kelas}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-semibold">Kelas {s.kelas}</div>
                    <div className="truncate text-[15px] text-navy-500">{fmtDate(s.date)} · {s.modes.length === 3 ? "Tiga mode" : s.modes.join(", ")}</div>
                  </div>
                  {q.pre != null && q.post != null ? (
                    <span className="rounded-full bg-clay-100 px-2.5 py-1 text-[15px] font-semibold text-clay-600">+{Math.round((q.post - q.pre) * 100)} poin</span>
                  ) : (
                    <span className="rounded-full bg-navy-50 px-2.5 py-1 text-[15px] font-semibold text-navy-500">{s.status === "draf" ? "Draf" : "Kuis belum"}</span>
                  )}
                </div>
              )
            })
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 border-t border-navy-200 py-10 text-center">
              <Maskot pose="tunggu" size={110} />
              <p className="text-[17px] text-navy-500">Belum ada sesi. Mulai sesi pertama dari menu Sesi Kelas.</p>
            </div>
          )}
          <div className="flex-1" />
          <button
            onClick={() => downloadFile(`kemana-koinku-cadangan-${new Date().toISOString().slice(0, 10)}.json`, exportJSON(), "application/json")}
            className="press mt-4 flex items-center gap-3 rounded-2xl bg-navy-50 px-4 py-3.5 text-left text-[15px] font-semibold"
          >
            <Download size={20} className="shrink-0" aria-hidden />
            Cadangkan data ke file agar tidak hilang saat browser dibersihkan.
          </button>
        </Card>
      </div>
    </GuruShell>
  )
}
