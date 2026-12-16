import { useRef } from "react"
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react"
import { ArrowRight, RotateCw, FastForward, Users, Lock } from "lucide-react"
import { Page, Stage, Overline } from "@/components/page"
import { Wheel } from "@/components/wheel"
import { Stat } from "@/components/stat"
import { Button } from "@/components/ui/button"
import { navigate } from "@/lib/router"
import { useData } from "@/lib/store"
import { ruinProbability } from "@/lib/sim"
import { pct, useViewportWidth } from "@/lib/utils"
import { LogoImage, Maskot, MaskotTip, MASKOT_NAME } from "@/components/maskot"

const MODES = [
  { n: "01", to: "/coba", icon: RotateCw, title: "Coba Sendiri", body: "Pasang koin di roda putar dan lihat peluang aslinya. Satu putaran, satu keputusan." },
  { n: "02", to: "/waktu", icon: FastForward, title: "Percepat Waktu", body: "Satu tombol, ratusan putaran. Lihat saldo sepuluh pemain bergerak di grafik." },
  { n: "03", to: "/kelas", icon: Users, title: "Satu Kelas", body: "Semua murid virtual bermain bersama. Hitung berapa yang untung dan berapa yang habis." },
]

function ModeChapter({ i, total, m }: { i: number; total: number; m: (typeof MODES)[number] }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 0.94 - (total - i) * 0.01])
  const Icon = m.icon
  return (
    <div ref={ref} className="sticky h-[62vh] min-h-[380px]" style={{ top: 112 + i * 28 }}>
      <motion.button
        style={{ scale, transformOrigin: "50% 0%" }}
        onClick={() => navigate(m.to)}
        className="glass lift group grid w-full items-end gap-6 rounded-[32px] p-7 text-left md:grid-cols-[1fr_auto] md:gap-10 md:p-14"
        aria-label={`Buka mode ${m.title}`}
      >
        <div>
          <div className="mb-8 flex items-center gap-4">
            <span className={`grid size-14 place-items-center rounded-2xl text-white shadow-[0_4px_0_0_rgb(19_33_63/0.25)] ${i === 1 ? "bg-clay-500" : "bg-navy-900"}`}><Icon size={26} aria-hidden /></span>
            <span className="eyebrow text-navy-500">Mode {m.n}</span>
          </div>
          <h3 className="text-[36px] font-extrabold leading-[1.05] md:text-[64px]">{m.title}</h3>
          <p className="mt-4 max-w-[560px] text-[20px] leading-[30px] text-navy-500">{m.body}</p>
        </div>
        <div className="flex items-end justify-between gap-8 md:flex-col">
          <span className="font-display text-[64px] font-black leading-none text-clay-500/90 md:text-[120px]">{m.n}</span>
          <span className="flex items-center gap-2 font-display text-[18px] font-extrabold text-clay-600">
            Buka mode <ArrowRight size={20} className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
          </span>
        </div>
      </motion.button>
    </div>
  )
}

export default function Beranda() {
  const s = useData((d) => d.settings)
  const ruin = ruinProbability(s, s.rounds)
  const vw = useViewportWidth()
  return (
    <Page>
      <div className="px-4 pb-6 xl:px-10">
        <Stage className="flex min-h-[calc(100dvh-120px)] flex-col justify-between gap-10 p-10 xl:px-[72px] xl:py-14">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto]">
            <div className="max-w-[640px]">
              <p className="eyebrow text-balance text-white/72">Simulasi peluang untuk kelas 5–6</p>
              <h1 className="mt-6 text-[72px] font-black leading-[0.95] tracking-[-0.03em] text-white xl:text-[104px]">
                Ke Mana
                <br />
                Koinku<span className="text-clay-500">?</span>
              </h1>
              <p className="mt-6 max-w-[560px] text-[20px] leading-[30px] text-white/84">
                Di gim, peluang menang {pct(s.pWin)} terdengar adil. Putar sendiri, percepat waktu, atau main satu kelas, lalu lihat ke mana koinnya pergi.
              </p>
              <div className="mt-9 flex flex-wrap gap-4">
                <Button size="lg" onClick={() => navigate("/coba")}>
                  Mulai simulasi <ArrowRight size={22} aria-hidden />
                </Button>
                <Button size="lg" variant="dark" onClick={() => navigate("/ortu")}>
                  Untuk orang tua
                </Button>
              </div>
            </div>
            <div className="relative justify-self-center pb-6">
              <motion.div animate={{ rotate: [0, 4, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
                <Wheel size={Math.min(460, vw - 120)} pWin={s.pWin} />
              </motion.div>
              {/* Maskot menyapa dari pojok kiri bawah roda */}
              <div className="absolute -bottom-2 left-0 flex flex-col items-start sm:-left-10">
                <div className="relative mb-1 ml-12 max-w-[200px] rounded-[18px] bg-white px-4 py-2.5 font-display text-[16px] font-extrabold leading-[21px] text-navy-900 shadow-[0_12px_28px_-12px_rgb(0_0_0/0.5)] sm:max-w-[230px] sm:text-[17px]">
                  Hai, aku {MASKOT_NAME}! Yuk cari tahu ke mana koinku pergi.
                  <span aria-hidden className="absolute -bottom-[6px] left-6 size-3.5 rotate-45 rounded-[3px] bg-white" />
                </div>
                <Maskot pose="halo" size={vw < 640 ? 96 : 146} sticker bob alt={`${MASKOT_NAME}, maskot koin`} />
              </div>
            </div>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            <Stat tone="dark" label="Peluang menang tiap putaran" value={pct(s.pWin)} note="Kedengarannya hampir adil." />
            <Stat tone="dark" accent label={`Bangkrut setelah ${s.rounds} putaran`} value={pct(ruin)} note="Dihitung pasti dari aturan permainan." />
            <Stat tone="dark" label="Yang selalu untung" value="Bandar" note="Karena aturannya dibuat begitu." />
          </div>
        </Stage>
      </div>

      <section className="px-6 pb-24 pt-20 xl:px-20">
        <Overline>Pilih mode</Overline>
        <h2 className="mt-4 text-[34px] font-extrabold leading-[1.08] md:text-[48px]">Tiga cara membuktikan siapa yang untung</h2>
        <p className="mt-4 max-w-[760px] text-[20px] leading-[30px] text-navy-500">
          Setiap mode memakai aturan yang sama: mulai dengan {s.start} koin, bertaruh {s.bet} koin, peluang menang {pct(s.pWin)}. Tidak ada uang sungguhan.
        </p>
        <MaskotTip pose="tunjuk" className="mt-8 max-w-[640px]" size={100}>
          Mulai dari Coba Sendiri, ya. Setelah itu kita percepat waktu dan main satu kelas.
        </MaskotTip>
        <div className="mt-12">
          {MODES.map((m, i) => (
            <ModeChapter key={m.n} i={i} total={MODES.length} m={m} />
          ))}
        </div>
        <div className="glass mt-10 flex flex-wrap items-center justify-between gap-6 rounded-[32px] p-10">
          <div className="flex items-center gap-5">
            <span className="grid size-14 place-items-center rounded-2xl bg-navy-900 text-white"><Lock size={24} aria-hidden /></span>
            <div>
              <h3 className="text-[28px] font-extrabold">Untuk guru</h3>
              <p className="text-[18px] text-navy-500">Atur peluang, jalankan sesi kelas, dan catat hasil kuis di panel guru.</p>
            </div>
          </div>
          <Button variant="secondary" size="lg" onClick={() => navigate("/guru")}>
            Buka panel guru
          </Button>
        </div>
      </section>
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/70 px-6 py-7 text-[16px] text-navy-500 xl:px-20">
        <LogoImage className="h-14" />
        <span>Simulasi untuk belajar di kelas. Tidak memakai uang sungguhan.</span>
      </footer>
    </Page>
  )
}
