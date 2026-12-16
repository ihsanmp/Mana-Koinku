import { useEffect, useMemo, useRef, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import { Landmark, TrendingUp, TrendingDown, X, ArrowRight, Play } from "lucide-react"
import { Page, Stage, Overline } from "@/components/page"
import { Button } from "@/components/ui/button"
import { getData, update, useData, type ClassRun } from "@/lib/store"
import { STUDENT_NAMES, playHistory, statusOf, summarize } from "@/lib/sim"
import { navigate } from "@/lib/router"
import { cn, num, pct } from "@/lib/utils"
import { MaskotTip } from "@/components/maskot"

export default function SatuKelas() {
  const s = useData((d) => d.settings)
  const session = useData((d) => d.sessions.find((x) => x.id === d.activeSessionId) ?? null)
  const size = session ? Math.min(session.present, 40) || s.classSize : s.classSize
  const R = s.classRounds
  const reduce = useReducedMotion()
  const [seed, setSeed] = useState(0)
  const [step, setStep] = useState(0) // putaran yang sudah ditampilkan
  const [running, setRunning] = useState(false)
  const timer = useRef<number | null>(null)

  const histories = useMemo(
    () => Array.from({ length: size }, () => playHistory({ pWin: s.pWin, start: s.start, bet: s.bet }, R)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [s.pWin, s.start, s.bet, R, size, seed],
  )
  const students = histories.map((h, i) => ({ name: STUDENT_NAMES[i % STUDENT_NAMES.length], balance: h[step] }))
  const sum = summarize(students, s)
  const done = step === R

  function start() {
    if (timer.current) window.clearInterval(timer.current)
    setSeed((x) => x + 1)
    setStep(0)
    setRunning(true)
  }

  useEffect(() => {
    if (!running) return
    if (reduce) {
      setStep(R)
      return
    }
    const per = Math.max(16, Math.round(3600 / R))
    timer.current = window.setInterval(() => setStep((x) => Math.min(R, x + 1)), per)
    return () => {
      if (timer.current) window.clearInterval(timer.current)
    }
  }, [running, seed, R, reduce])

  useEffect(() => {
    if (!running || step < R) return
    setRunning(false)
    if (timer.current) window.clearInterval(timer.current)
    const run: ClassRun = {
      at: new Date().toISOString(),
      size,
      rounds: R,
      total: sum.total,
      bandar: sum.bandar,
      untung: sum.untung,
      rugi: sum.rugi + sum.impas,
      bangkrut: sum.bangkrut,
      luckyNames: students.filter((x) => x.balance > s.start).map((x) => x.name),
    }
    update((d) => {
      d.lastClassRun = run
      const ses = d.sessions.find((x) => x.id === getData().activeSessionId)
      if (ses) ses.classRun = run
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, running])

  const cols = size > 30 ? 8 : 6

  return (
    <Page>
      <div className="grid gap-10 px-4 pb-10 lg:grid-cols-[minmax(0,860px)_1fr] xl:px-10 xl:pr-20">
        <Stage className="flex min-h-[calc(100dvh-130px)] flex-col gap-5 p-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[24px] font-extrabold text-white">
              {size} murid · {R} putaran · menang {pct(s.pWin)}
            </h2>
            <span className="glass-chip flex items-center gap-2 rounded-full px-3.5 py-2 text-[15px] font-semibold text-white">
              <span className={cn("size-2 rounded-full", running ? "animate-pulse bg-clay-500" : done ? "bg-clay-500" : "bg-white/50")} />
              {running ? "Bermain…" : done ? "Selesai" : "Siap"}
            </span>
          </div>
          <div className="grid flex-1 content-center gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
            {students.map((st, i) => (
              <StudentTile key={i} name={st.name} balance={st.balance} status={step === 0 ? "impas" : statusOf(st.balance, s)} />
            ))}
          </div>
          <div>
            <div className="flex justify-between text-[15px] font-semibold text-white/80">
              <span>Putaran</span>
              <span className="tabular text-white">{step} dari {R}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded bg-white/14">
              <div className="h-full rounded bg-clay-500 transition-[width] duration-100" style={{ width: `${(step / R) * 100}%` }} />
            </div>
          </div>
        </Stage>

        <div className="flex flex-col gap-5 pt-6">
          <div>
            <Overline>Mode 03 · Satu kelas</Overline>
            <h1 className="mt-2.5 text-[40px] font-extrabold leading-[1.1]">Satu kelas bermain bersama</h1>
            <p className="mt-2.5 text-[17px] leading-[26px] text-navy-500">
              Setiap murid mulai dengan {s.start} koin. Totalnya {num(size * s.start)} koin.
            </p>
          </div>
          <MaskotTip pose={done ? "kaget" : running ? "amati" : "tunjuk"} size={88}>
            {done
              ? `${pct(Math.max(0, sum.bandar) / sum.total)} koin kelas pindah ke bandar. Yuk lihat hasilnya!`
              : running
                ? "Perhatikan uang bandar. Angkanya terus naik, kan?"
                : "Ayo kita lihat, ke mana koin satu kelas pergi?"}
          </MaskotTip>
          <div className="glass rounded-[22px] px-6 py-5">
            <div className="flex items-center gap-2.5 text-[15px] font-semibold text-navy-500"><Landmark size={20} className="text-navy-900" aria-hidden />Uang bandar</div>
            <motion.div key={sum.bandar} initial={{ opacity: 0.6 }} animate={{ opacity: 1 }} className="mt-1 font-display text-[56px] font-black leading-none text-clay-500 tabular">
              {sum.bandar >= 0 ? "+" : "−"}
              {num(Math.abs(sum.bandar))} koin
            </motion.div>
            <p className="mt-2 text-[17px] text-navy-500">
              {step === 0 ? "Tekan mulai untuk melihat ke mana koin kelas pergi." : `${pct(Math.max(0, sum.bandar) / sum.total)} koin kelas sudah pindah ke bandar.`}
            </p>
          </div>
          <div className="glass space-y-3.5 rounded-[22px] px-6 py-5">
            {[
              ["Bangkrut", sum.bangkrut, "bg-navy-900"],
              ["Rugi", sum.rugi, "bg-clay-500"],
              ["Untung", sum.untung, "bg-navy-200"],
            ].map(([l, n, c]) => (
              <div key={l as string} className="flex items-center gap-3">
                <span className="w-[76px] text-[15px] font-semibold">{l}</span>
                <div className="h-3 flex-1 overflow-hidden rounded-md bg-navy-200/40">
                  <div className={cn("h-full rounded-md transition-[width] duration-200", c as string)} style={{ width: `${step ? ((n as number) / size) * 100 : 0}%` }} />
                </div>
                <span className="w-8 text-right font-display text-[24px] font-extrabold tabular">{step ? (n as number) : 0}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            {done ? (
              <>
                <Button size="lg" onClick={() => navigate("/hasil")}>Lihat hasilnya <ArrowRight size={22} aria-hidden /></Button>
                <Button size="lg" variant="secondary" onClick={start}>Main lagi</Button>
              </>
            ) : (
              <Button size="lg" onClick={start} disabled={running}>
                <Play size={20} aria-hidden /> {running ? "Sedang bermain…" : `Mulai ${R} putaran`}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Page>
  )
}

function StudentTile({ name, balance, status }: { name: string; balance: number; status: "untung" | "rugi" | "bangkrut" | "impas" }) {
  const Icon = status === "untung" ? TrendingUp : status === "rugi" ? TrendingDown : status === "bangkrut" ? X : null
  return (
    <div
      className={cn(
        "flex flex-col gap-0.5 rounded-[14px] px-3.5 py-3 transition-colors duration-300",
        status === "untung" && "bg-white/94 text-navy-900",
        status === "rugi" && "bg-clay-100/90 text-navy-900",
        status === "bangkrut" && "glass-chip text-white",
        status === "impas" && "bg-white/14 text-white",
      )}
    >
      <div className="flex items-center justify-between text-[15px] font-semibold">
        <span className={status === "bangkrut" || status === "impas" ? "text-white/78" : "text-navy-500"}>{name}</span>
        {Icon && <Icon size={16} className={status === "rugi" ? "text-clay-600" : status === "bangkrut" ? "text-clay-500" : ""} aria-hidden />}
      </div>
      <span className={cn("font-display text-[26px] font-black leading-[30px] tabular", status === "rugi" && "text-clay-600")}>{balance}</span>
      <span className={cn("text-[11px] font-bold uppercase tracking-[0.1em]", status === "bangkrut" ? "text-white/62" : status === "rugi" ? "text-clay-600" : status === "impas" ? "text-white/62" : "text-navy-500")}>
        {status === "impas" ? "mulai" : status}
      </span>
    </div>
  )
}
