import { useMemo, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import { Info } from "lucide-react"
import { Page, Stage, Overline } from "@/components/page"
import { MaskotTip, type Pose } from "@/components/maskot"
import { Stat } from "@/components/stat"
import { Button } from "@/components/ui/button"
import { useData } from "@/lib/store"
import { playHistory, ruinProbability } from "@/lib/sim"
import { cn, num, pct } from "@/lib/utils"

const PLAYERS = 10

export default function PercepatWaktu() {
  const s = useData((d) => d.settings)
  const options = Array.from(new Set([10, 50, s.rounds])).sort((a, b) => a - b)
  const [rounds, setRounds] = useState(s.rounds)
  const [runId, setRunId] = useState(0)
  const reduce = useReducedMotion()

  const runs = useMemo(
    () => Array.from({ length: PLAYERS }, () => playHistory({ pWin: s.pWin, start: s.start, bet: s.bet }, rounds)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [s.pWin, s.start, s.bet, rounds, runId],
  )
  const finals = runs.map((r) => r[r.length - 1])
  const broke = finals.filter((f) => f < s.bet).length
  const profit = finals.filter((f) => f > s.start).length
  const me = runs[0]
  const meBrokeAt = me.findIndex((v) => v < s.bet)
  const ruin = ruinProbability(s, rounds)

  // area grafik
  const W = 760, H = 500
  const yMax = Math.max(s.start * 2, ...runs.flat()) * 1.08
  const x = (i: number) => (i / rounds) * W
  const y = (v: number) => H - (v / yMax) * H
  const path = (r: number[]) => {
    const step = Math.max(1, Math.floor(rounds / 120))
    let d = `M0 ${y(r[0])}`
    for (let i = step; i < r.length; i += step) d += ` L${x(i).toFixed(1)} ${y(r[i]).toFixed(1)}`
    d += ` L${x(r.length - 1).toFixed(1)} ${y(r[r.length - 1]).toFixed(1)}`
    return d
  }
  const ticks = [0, s.start, s.start * 2].filter((t) => t < yMax)
  const best = finals.indexOf(Math.max(...finals))
  const maxRounds = options[options.length - 1]
  const [tip, pose]: [string, Pose] =
    rounds < maxRounds && broke * 2 < PLAYERS
      ? [`Baru ${rounds} putaran, jadi belum kelihatan. Coba pilih ${maxRounds} putaran, lalu lihat lagi garismu.`, "tunjuk"]
      : broke > 0
        ? [`${broke} dari ${PLAYERS} pemain bangkrut. Makin lama bermain, makin banyak koin pindah ke bandar.`, broke * 2 >= PLAYERS ? "kaget" : "amati"]
        : ["Coba jalankan lagi. Makin lama bermain, makin banyak koin pindah ke bandar.", "amati"]

  return (
    <Page>
      <div className="grid gap-10 px-4 pb-10 lg:grid-cols-[minmax(0,860px)_1fr] xl:px-10 xl:pr-20">
        <Stage className="flex min-h-[calc(100dvh-130px)] flex-col gap-5 p-9">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-[24px] font-extrabold text-white">Saldo {PLAYERS} pemain selama {rounds} putaran</h2>
            <div className="flex gap-5 text-[15px] font-semibold text-white/80">
              <span className="flex items-center gap-2"><span className="h-[3px] w-6 rounded bg-clay-500" />Kamu</span>
              <span className="flex items-center gap-2"><span className="h-[3px] w-6 rounded bg-white/45" />Pemain lain</span>
              <span className="flex items-center gap-2"><span className="w-6 border-t-2 border-dashed border-white/60" />Modal awal</span>
            </div>
          </div>
          <div className="relative flex-1">
            <svg viewBox={`-48 -10 ${W + 60} ${H + 44}`} className="h-full w-full" role="img" aria-label={`Grafik: ${broke} dari ${PLAYERS} pemain bangkrut`}>
              {ticks.map((t) => (
                <g key={t}>
                  <line x1={0} x2={W} y1={y(t)} y2={y(t)} stroke="white" strokeOpacity={t === s.start ? 0.6 : t === 0 ? 0.3 : 0.08} strokeDasharray={t === s.start ? "6 6" : undefined} strokeWidth={t === s.start ? 2 : 1} />
                  <text x={-12} y={y(t) + 5} textAnchor="end" fill="white" fillOpacity={0.6} fontSize={15} fontWeight={600}>{t}</text>
                </g>
              ))}
              {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                <text key={f} x={W * f} y={H + 30} textAnchor={f === 0 ? "start" : f === 1 ? "end" : "middle"} fill="white" fillOpacity={0.6} fontSize={15} fontWeight={600}>
                  {Math.round(rounds * f)}
                </text>
              ))}
              {runs.slice(1).map((r, k) => (
                <motion.path
                  key={`${runId}-${rounds}-${k}`}
                  d={path(r)}
                  fill="none"
                  stroke="white"
                  strokeOpacity={k + 1 === best ? 0.85 : 0.3}
                  strokeWidth={k + 1 === best ? 2.5 : 2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  initial={{ pathLength: reduce ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.6, delay: k * 0.06, ease: [0.4, 0, 0.2, 1] }}
                />
              ))}
              <motion.path
                key={`${runId}-${rounds}-me`}
                d={path(me)}
                fill="none"
                stroke="#C2643F"
                strokeWidth={4.5}
                strokeLinejoin="round"
                strokeLinecap="round"
                initial={{ pathLength: reduce ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.8, delay: 0.6, ease: [0.4, 0, 0.2, 1] }}
              />
              {meBrokeAt > 0 && (
                <motion.circle
                  key={`${runId}-dot`}
                  cx={x(meBrokeAt)}
                  cy={y(0)}
                  r={8}
                  fill="#C2643F"
                  stroke="white"
                  strokeWidth={3}
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.4, 1] }}
                  transition={{ delay: 2.4, duration: 0.5 }}
                />
              )}
            </svg>
            <motion.div
              key={`${runId}-${rounds}-call`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2.4 }}
              className={cn("absolute right-2 top-0 rounded-[10px] px-3 py-2 text-[15px] font-semibold", meBrokeAt > 0 ? "bg-clay-600 text-white" : "bg-white/92 text-navy-900")}
            >
              {meBrokeAt > 0 ? `Kamu bangkrut di putaran ${meBrokeAt}` : `Saldomu sekarang ${me[me.length - 1]} koin`}
            </motion.div>
          </div>
        </Stage>

        <div className="flex flex-col gap-5 pt-6">
          <div>
            <Overline>Mode 02 · Percepat waktu</Overline>
            <h1 className="mt-2.5 text-[40px] font-extrabold leading-[1.1]">{rounds} putaran dalam sekejap</h1>
            <p className="mt-2.5 text-[17px] leading-[26px] text-navy-500">
              {PLAYERS} pemain mulai dengan {s.start} koin dan bertaruh {s.bet} koin tiap putaran.
            </p>
          </div>
          <MaskotTip pose={pose} size={88}>{tip}</MaskotTip>
          <div className="glass flex gap-1 rounded-[16px] p-1" role="radiogroup" aria-label="Jumlah putaran">
            {options.map((o) => (
              <button
                key={o}
                role="radio"
                aria-checked={rounds === o}
                onClick={() => setRounds(o)}
                className={cn("press h-11 flex-1 rounded-[12px] text-[16px] font-semibold", rounds === o ? "bg-navy-900 text-white" : "text-navy-900")}
              >
                {o} putaran
              </button>
            ))}
          </div>
          <Button size="lg" className="self-start" onClick={() => setRunId((r) => r + 1)}>Jalankan lagi</Button>
          <Stat size="md" accent label="Bangkrut" value={`${broke} dari ${PLAYERS}`} />
          <Stat size="md" label="Untung" value={`${profit} dari ${PLAYERS}`} />
          <div className="glass flex items-start gap-3 rounded-[16px] px-4 py-3.5 text-[17px] leading-[26px]">
            <Info size={20} className="mt-0.5 shrink-0" aria-hidden />
            <span>
              Dihitung pasti dari aturannya: {pct(ruin)} pemain bangkrut setelah {num(rounds)} putaran.
            </span>
          </div>
        </div>
      </div>
    </Page>
  )
}
