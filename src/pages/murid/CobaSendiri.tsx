import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { Check, X, RotateCcw } from "lucide-react"
import { Page, Stage, Overline } from "@/components/page"
import { Wheel } from "@/components/wheel"
import { Button } from "@/components/ui/button"
import { useData } from "@/lib/store"
import { spin, wheelSlices } from "@/lib/sim"
import { cn, pct, useViewportWidth } from "@/lib/utils"
import { MaskotTip, type Pose } from "@/components/maskot"

type Spin = { win: boolean; bet: number }

export default function CobaSendiri() {
  const s = useData((d) => d.settings)
  const vw = useViewportWidth()
  const [balance, setBalance] = useState(s.start)
  const [bet, setBet] = useState(s.bet)
  const [rotation, setRotation] = useState(0)
  const [from, setFrom] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [pending, setPending] = useState<Spin | null>(null)
  const [last, setLast] = useState<Spin | null>(null)
  const [history, setHistory] = useState<Spin[]>([])

  const bets = Array.from(new Set([s.bet, s.bet * 2, s.bet * 5]))
  const broke = balance < Math.min(...bets)
  const canSpin = !spinning && balance >= bet

  function doSpin() {
    if (!canSpin) return
    const win = spin(s.pWin)
    // pilih kotak acak dengan jenis yang sesuai hasil, lalu putar 5 kali + berhenti di kotak itu
    const candidates = wheelSlices(s.pWin).filter((sl) => sl.win === win)
    const sl = candidates[Math.floor(Math.random() * candidates.length)]
    const room = (sl.end - sl.start) / 2 - 3
    const jitter = (Math.random() * 2 - 1) * room
    const targetMod = (((-(sl.center + jitter)) % 360) + 360) % 360
    const curMod = ((rotation % 360) + 360) % 360
    const delta = ((targetMod - curMod + 360) % 360) + 360 * 5
    setLast(null)
    setPending({ win, bet })
    setSpinning(true)
    setFrom(rotation)
    setRotation(rotation + delta)
  }

  function onSpinEnd() {
    if (!pending) return
    setBalance((b) => b + (pending.win ? pending.bet : -pending.bet))
    setHistory((h) => [...h, pending].slice(-12))
    setLast(pending)
    setPending(null)
    setSpinning(false)
  }

  function restart() {
    setBalance(s.start)
    setHistory([])
    setLast(null)
    setBet(s.bet)
  }

  const wins = history.filter((h) => h.win).length
  const diff = balance - s.start
  const losses = history.length - wins
  // Ucapan + pose maskot: menjelaskan, bukan merayakan kemenangan (menang → pose "pikir").
  const [tip, pose]: [string, Pose] = broke
    ? ["Koinmu habis! Semuanya pindah ke bandar. Mau coba lagi dari awal?", "sedih"]
    : spinning
      ? ["Berputar… berputar… Kira-kira berhenti di kotak mana, ya?", "amati"]
      : !last
        ? ["Coba perhatikan rodanya. Kotak mata × sedikit lebih lebar, lho!", "tunjuk"]
        : history.length >= 8 && losses > wins
          ? [`Sudah ${history.length} putaran: kalah ${losses} kali, menang ${wins} kali. Kotak kalah memang lebih lebar.`, "jelaskan"]
          : last.win
            ? ["Menang sekali bukan berarti akan terus menang. Coba putar beberapa kali lagi.", "pikir"]
            : ["Yah, koinmu berkurang. Kotak kalah lebih lebar, jadi lebih sering kena.", "sedih"]

  return (
    <Page>
      <div className="grid gap-10 px-4 pb-10 lg:grid-cols-[minmax(0,760px)_1fr] xl:px-10 xl:pr-20">
        <Stage className="flex min-h-[calc(100dvh-130px)] flex-col items-center justify-center gap-7 p-10">
          <motion.div key={`w${history.length}`} initial={false} animate={last ? { scale: [1, 1.035, 1] } : { scale: 1 }} transition={{ duration: 0.42, ease: [0.23, 1, 0.32, 1] }}>
            <Wheel size={Math.min(540, vw - 120)} pWin={s.pWin} rotation={rotation} from={from} spinning={spinning} onSpinEnd={onSpinEnd} />
          </motion.div>
          {s.showOdds && (
            <div className="flex flex-wrap justify-center gap-7 text-[15px] font-semibold text-white/86">
              <span className="flex items-center gap-2.5"><span className="size-[18px] rounded-[5px] border border-white/50 bg-white" />10 kotak senyum: menang, koin ×2</span>
              <span className="flex items-center gap-2.5"><span className="size-[18px] rounded-[5px] border border-white/50 bg-clay-500" />10 kotak mata ×: kalah, lebih lebar</span>
            </div>
          )}
          <AnimatePresence>
            {last && (
              <motion.div
                key={history.length}
                role="status"
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
                transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                className="absolute left-8 top-8 flex items-center gap-3 rounded-[18px] bg-white/92 px-5 py-3.5 text-navy-900 shadow-[0_10px_28px_-8px_rgb(0_0_0/0.3)] backdrop-blur-xl"
              >
                <span className={cn("grid size-9 place-items-center rounded-full text-white", last.win ? "bg-navy-900" : "bg-clay-500")}>
                  {last.win ? <Check size={18} aria-hidden /> : <X size={18} aria-hidden />}
                </span>
                <span>
                  <span className="block font-display text-[24px] font-extrabold leading-tight">{last.win ? "Menang" : "Kalah"}</span>
                  <span className="text-[16px] text-navy-500">{last.win ? `Koinmu bertambah ${last.bet}.` : `Koinmu berkurang ${last.bet}.`}</span>
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </Stage>

        <div className="flex flex-col gap-6 pt-6">
          <div>
            <Overline>Mode 01 · Coba sendiri</Overline>
            <h1 className="mt-2.5 text-[40px] font-extrabold leading-[1.1]">Putar rodanya sendiri</h1>
          </div>

          <MaskotTip pose={pose} size={92}>{tip}</MaskotTip>

          <div className="glass flex items-end justify-between rounded-[22px] px-6 py-5">
            <div>
              <div className="text-[15px] font-semibold text-navy-500">Saldo kamu</div>
              <div className="mt-1 flex items-baseline gap-2.5">
                <motion.span key={balance} initial={{ opacity: 0.4, y: 6 }} animate={{ opacity: 1, y: 0 }} className="font-display text-[64px] font-black leading-none tabular">
                  {balance}
                </motion.span>
                <span className="font-display text-[24px] font-extrabold text-navy-500">koin</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[15px] font-semibold text-navy-500">Mulai dari {s.start} koin</div>
              <div className={cn("font-display text-[24px] font-extrabold tabular", diff < 0 ? "text-clay-600" : "text-navy-900")}>
                {diff > 0 ? "+" : diff < 0 ? "−" : ""}
                {Math.abs(diff)} koin
              </div>
            </div>
          </div>

          <fieldset>
            <legend className="text-[15px] font-semibold text-navy-500">Taruhan tiap putaran</legend>
            <div className="mt-2.5 flex gap-2.5" role="radiogroup">
              {bets.map((b) => (
                <button
                  key={b}
                  role="radio"
                  aria-checked={bet === b}
                  disabled={spinning}
                  onClick={() => setBet(b)}
                  className={cn("press h-12 rounded-full px-5 font-display text-[17px] font-extrabold", bet === b ? "chunky bg-navy-900 text-white [--chunk:#070e1f]" : "border-2 border-navy-200 bg-white")}
                >
                  {b} koin
                </button>
              ))}
            </div>
          </fieldset>

          {broke ? (
            <div className="flex flex-wrap items-center gap-4">
              <p className="font-display text-[22px] font-extrabold text-clay-600">Koinmu habis.</p>
              <Button size="lg" onClick={restart}>
                <RotateCcw size={20} aria-hidden /> Mulai lagi dengan {s.start} koin
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              <Button size="lg" onClick={doSpin} disabled={!canSpin}>
                {spinning ? "Memutar…" : history.length ? "Putar lagi" : "Putar roda"}
              </Button>
              {history.length > 0 && !spinning && (
                <Button size="lg" variant="secondary" onClick={restart}>Ulangi</Button>
              )}
            </div>
          )}

          <div>
            <div className="flex justify-between text-[15px] font-semibold">
              <span className="text-navy-500">{history.length ? `${history.length} putaran terakhir` : "Belum ada putaran"}</span>
              {history.length > 0 && <span>Menang {wins} · Kalah {history.length - wins}</span>}
            </div>
            <div className="mt-2.5 flex min-h-8 flex-wrap gap-2">
              {history.map((h, i) => (
                <span key={i} className={cn("grid size-8 place-items-center rounded-full text-white", h.win ? "bg-navy-900" : "bg-clay-500")} aria-label={h.win ? "menang" : "kalah"}>
                  {h.win ? <Check size={16} aria-hidden /> : <X size={16} aria-hidden />}
                </span>
              ))}
            </div>
          </div>

          <div className="glass space-y-4 rounded-[22px] px-6 py-5">
            <OddsBar label="Kelihatannya" note="Roda tampak separuh-separuh" win={0.5} />
            <OddsBar label="Sebenarnya" note="Kotak kalah lebih lebar" win={s.pWin} />
          </div>
        </div>
      </div>
    </Page>
  )
}

function OddsBar({ label, note, win }: { label: string; note: string; win: number }) {
  return (
    <div>
      <div className="flex justify-between text-[15px] font-semibold">
        <span>{label}</span>
        <span className="text-navy-500">{note}</span>
      </div>
      <div className="mt-2 flex h-[30px] gap-[3px] text-[12px] font-bold uppercase tracking-[0.08em] text-white">
        <div className="flex items-center rounded-l-[9px] bg-navy-900 pl-3" style={{ flex: win }}>Menang {pct(win)}</div>
        <div className="flex items-center justify-end rounded-r-[9px] bg-clay-600 pr-3" style={{ flex: 1 - win }}>Kalah {pct(1 - win)}</div>
      </div>
    </div>
  )
}
