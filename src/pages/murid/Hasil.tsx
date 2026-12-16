import { MessageCircle, BookOpen, ArrowRight } from "lucide-react"
import { Maskot, MaskotTip } from "@/components/maskot"
import { Page, Stage, Overline } from "@/components/page"
import { Stat } from "@/components/stat"
import { Button } from "@/components/ui/button"
import { useData } from "@/lib/store"
import { navigate } from "@/lib/router"
import { num, pct, rupiah } from "@/lib/utils"

const THINGS = [
  { label: "porsi jajan", price: 10000 },
  { label: "buku cerita", price: 30000 },
  { label: "bola sepak", price: 100000 },
]

export default function Hasil() {
  const run = useData((d) => d.lastClassRun)
  const s = useData((d) => d.settings)
  const content = useData((d) => d.content)

  if (!run) {
    return (
      <Page>
        <div className="px-4 pb-10 xl:px-10">
          <Stage className="flex min-h-[calc(100dvh-130px)] flex-col items-center justify-center gap-6 p-10 text-center">
            <Maskot pose="tunggu" size={170} sticker bob />
            <h1 className="max-w-[720px] text-[48px] font-black leading-[1.05] text-white">Hasil muncul setelah satu kelas bermain</h1>
            <p className="max-w-[560px] text-[20px] leading-[30px] text-white/80">Jalankan mode Satu Kelas dulu. Setelah itu, halaman ini menghitung berapa koin yang pindah ke bandar.</p>
            <Button size="lg" onClick={() => navigate("/kelas")}>Buka Satu Kelas <ArrowRight size={22} aria-hidden /></Button>
          </Stage>
        </div>
      </Page>
    )
  }

  const money = run.bandar * s.coinValue
  const lost = Math.max(0, run.bandar)
  const lucky = run.luckyNames
  const discussion = content.discussion.map((q, i) =>
    i === 1 && lucky.length ? `${listNames(lucky)} untung. Apakah ${lucky.length > 1 ? "mereka" : "dia"} pintar, atau hanya beruntung?` : q,
  )

  return (
    <Page>
      <div className="grid gap-10 px-4 pb-10 lg:grid-cols-[minmax(0,800px)_1fr] xl:px-10 xl:pr-20">
        <Stage className="flex min-h-[calc(100dvh-130px)] flex-col justify-between gap-8 p-12">
          <div>
            <p className="eyebrow text-white/72">Hasil satu kelas · {run.rounds} putaran</p>
            <h1 className="mt-5 text-[64px] font-black leading-[1.02] tracking-[-0.02em] text-white xl:text-[80px]">
              {num(lost)} koin pindah ke bandar.
            </h1>
            <p className="mt-5 max-w-[640px] text-[20px] leading-[30px] text-white/84">
              Contoh: kalau 1 koin dibeli seharga {rupiah(s.coinValue)}, kelas ini kehilangan {rupiah(Math.max(0, money))}. Uang itu sebenarnya bisa jadi:
            </p>
          </div>
          <div>
            <div className="flex justify-between text-[15px] font-semibold">
              <span className="text-white/72">{num(run.total)} koin milik kelas</span>
              <span className="text-white">{pct(lost / run.total)} hilang</span>
            </div>
            <div className="mt-3 flex h-14 gap-1 text-[15px] font-semibold text-white">
              <div className="flex items-center rounded-l-[14px] bg-clay-600 px-4" style={{ flex: lost }}>Bandar · {num(lost)}</div>
              <div className="flex items-center rounded-r-[14px] bg-white/16 px-4" style={{ flex: Math.max(1, run.total - lost) }}>Murid · {num(run.total - lost)}</div>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {THINGS.map((t) => (
              <Stat key={t.label} tone="dark" size="md" label={`${t.label} ${rupiah(t.price)}`} value={num(Math.floor(Math.max(0, money) / t.price))} />
            ))}
          </div>
        </Stage>

        <div className="flex flex-col gap-5 pt-6">
          <div>
            <Overline>Refleksi di kelas</Overline>
            <h2 className="mt-2.5 text-[40px] font-extrabold leading-[1.1]">Ayo diskusi</h2>
          </div>
          <MaskotTip pose="jelaskan" size={92}>Koin-koin itu tidak hilang begitu saja. Semuanya pindah ke bandar.</MaskotTip>
          <div className="glass rounded-[22px] px-6 py-5">
            <div className="flex items-center gap-2.5 text-[15px] font-semibold text-navy-500"><MessageCircle size={20} className="text-navy-900" aria-hidden />Pertanyaan untuk dibahas</div>
            <ol className="mt-4 space-y-4">
              {discussion.map((q, i) => (
                <li key={i} className="flex gap-3.5 text-[17px] leading-[26px]">
                  <span className="grid size-[30px] shrink-0 place-items-center rounded-full bg-navy-900 text-[15px] font-semibold text-white">{i + 1}</span>
                  {q}
                </li>
              ))}
            </ol>
          </div>
          <div className="glass rounded-[22px] px-6 py-5">
            <div className="flex items-center gap-2.5 text-[15px] font-semibold text-navy-500"><BookOpen size={20} className="text-navy-900" aria-hidden />Words to know</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {content.vocab.map((w) => (
                <span key={w} className="rounded-full border border-navy-200 bg-navy-50 px-3.5 py-2 text-[15px] font-semibold">{w}</span>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" onClick={() => navigate("/ortu")}>Untuk orang tua <ArrowRight size={22} aria-hidden /></Button>
            <Button size="lg" variant="secondary" onClick={() => navigate("/coba")}>Ulangi simulasi</Button>
          </div>
        </div>
      </div>
    </Page>
  )
}

function listNames(n: string[]) {
  const shown = n.slice(0, 3)
  const rest = n.length - shown.length
  if (rest > 0) return `${shown.join(", ")}, dan ${rest} lainnya`
  if (shown.length === 1) return shown[0]
  return `${shown.slice(0, -1).join(", ")} dan ${shown[shown.length - 1]}`
}
