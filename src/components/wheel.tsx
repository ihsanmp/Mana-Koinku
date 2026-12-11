import { useMemo } from "react"
import { motion, useReducedMotion } from "motion/react"
import { wheelSlices } from "@/lib/sim"

type Props = {
  size: number
  pWin: number
  rotation?: number // derajat, searah jarum jam
  from?: number // rotasi sebelum putaran ini (untuk menghitung detak penunjuk)
  spinning?: boolean
  onSpinEnd?: () => void
}

const NAVY = "#13213F"
const CLAY = "#C2643F"
const CREAM = "#F7E6DE"
const SPIN_S = 2.6
// kurva putaran: cepat di awal, melambat panjang di akhir
const EASE: [number, number, number, number] = [0.17, 0.67, 0.12, 0.99]

/** Perkiraan waktu (0–1) saat roda sudah menempuh `p` (0–1) dari putarannya, untuk kurva EASE. */
function timeAt(p: number) {
  // invers numerik dari bezier ease; cukup akurat untuk detak penunjuk
  const bez = (t: number, a: number, b: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3
  let lo = 0, hi = 1
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2
    // cari parameter u yang memberi progres p, lalu kembalikan waktu x(u)
    if (bez(mid, EASE[1], EASE[3]) < p) lo = mid
    else hi = mid
  }
  return bez((lo + hi) / 2, EASE[0], EASE[2])
}

/**
 * Roda gaya stiker: garis tebal, pasak bulat, dan wajah di tiap kotak.
 * Kotak putih = menang (senyum), kotak clay = kalah (cemberut) dan sedikit lebih lebar.
 */
export function Wheel({ size, pWin, rotation = 0, from = 0, spinning, onSpinEnd }: Props) {
  const reduce = useReducedMotion()
  const k = size / 190 // skala garis terhadap mockup
  const c = size / 2
  const rOuter = c - 3 * k
  const rSlices = rOuter - 14 * k
  const slices = wheelSlices(pWin)
  const P = (r: number, deg: number) => [c + r * Math.cos(((deg - 90) * Math.PI) / 180), c + r * Math.sin(((deg - 90) * Math.PI) / 180)]

  // detak penunjuk: satu ketukan setiap kali sebuah pasak lewat
  const tick = useMemo(() => {
    const delta = rotation - from
    if (!spinning || reduce || delta <= 0) return null
    const pegs = slices.map((s) => ((s.end % 360) + 360) % 360)
    const times: number[] = [0]
    const values: number[] = [0]
    const startMod = ((from % 360) + 360) % 360
    for (let a = 0; a <= delta; a += 1) {
      // pasak di sudut g berada di bawah penunjuk saat (g + rotasi) ≡ 0
      const ang = (((360 - ((startMod + a) % 360)) % 360) + 360) % 360
      if (pegs.some((g) => Math.abs(g - ang) < 0.5)) {
        const t = timeAt(a / delta)
        const last = times[times.length - 1]
        if (t - last < 0.004) continue
        times.push(Math.min(0.999, t), Math.min(0.9995, t + Math.min(0.02, (t - last) * 0.6)))
        values.push(-16, 0)
      }
    }
    times.push(1)
    values.push(0)
    return { times, values }
  }, [spinning, rotation, from, reduce, slices])

  return (
    <div
      className="relative"
      style={{ width: size, height: size + 28 * k }}
      role="img"
      aria-label={`Roda dengan 10 kotak menang (wajah senyum) dan 10 kotak kalah (wajah cemberut) yang lebih lebar. Peluang menang ${Math.round(pWin * 100)} persen.`}
    >
      <motion.svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="absolute left-0 drop-shadow-[0_18px_30px_rgb(0_0_0/0.22)]"
        style={{ top: 28 * k }}
        initial={false}
        animate={{ rotate: rotation }}
        transition={spinning && !reduce ? { duration: SPIN_S, ease: EASE } : { duration: 0 }}
        onAnimationComplete={() => spinning && onSpinEnd?.()}
      >
        <circle cx={c} cy={c} r={rOuter} fill="#FFFFFF" stroke={NAVY} strokeWidth={4 * k} />
        {slices.map((s, i) => {
          const [x0, y0] = P(rSlices, s.start)
          const [x1, y1] = P(rSlices, s.end)
          return (
            <path
              key={i}
              d={`M${c} ${c} L${x0} ${y0} A${rSlices} ${rSlices} 0 0 1 ${x1} ${y1} Z`}
              fill={s.win ? "#FFFFFF" : CLAY}
              stroke={NAVY}
              strokeWidth={3 * k}
              strokeLinejoin="round"
            />
          )
        })}
        <circle cx={c} cy={c} r={rSlices} fill="none" stroke={NAVY} strokeWidth={4 * k} />
        {slices.map((s, i) => {
          const [x, y] = P(rSlices * 0.77, s.center)
          const col = s.win ? NAVY : "#FFFFFF"
          const F = 1.3 // ukuran wajah, cukup besar untuk proyektor
          const e = 2.6 * k * F, ey = 1.8 * k * F, m = 3.6 * k * F
          const sw = 1.6 * k * 1.25
          const xe = 1.4 * k * F
          // menang: mata titik + senyum. kalah: mata "x" + mulut bergelombang.
          // Mata "x" tetap terbaca walau wajahnya terbalik saat roda berputar.
          return s.win ? (
            <g key={`f${i}`} transform={`rotate(${s.center} ${x} ${y})`}>
              <circle cx={x - e} cy={y - ey} r={1.4 * k * F} fill={col} />
              <circle cx={x + e} cy={y - ey} r={1.4 * k * F} fill={col} />
              <path d={`M${x - m} ${y + 1.2 * k * F} Q${x} ${y + 5 * k * F} ${x + m} ${y + 1.2 * k * F}`} fill="none" stroke={col} strokeWidth={sw} strokeLinecap="round" />
            </g>
          ) : (
            <g key={`f${i}`} transform={`rotate(${s.center} ${x} ${y})`} stroke={col} strokeWidth={sw} strokeLinecap="round" fill="none">
              {[-e, e].map((dx) => (
                <path key={dx} d={`M${x + dx - xe} ${y - ey - xe} L${x + dx + xe} ${y - ey + xe} M${x + dx + xe} ${y - ey - xe} L${x + dx - xe} ${y - ey + xe}`} />
              ))}
              <path d={`M${x - m} ${y + 3 * k * F} q${m / 2} ${-1.6 * k * F} ${m} 0 t${m} 0`} />
            </g>
          )
        })}
        {slices.map((s, i) => {
          const [x, y] = P(rOuter - 7 * k, s.end)
          return <circle key={`p${i}`} cx={x} cy={y} r={4.5 * k} fill={CREAM} stroke={NAVY} strokeWidth={2 * k} />
        })}
        <circle cx={c} cy={c} r={22 * k} fill={CLAY} stroke={NAVY} strokeWidth={4 * k} />
        <circle cx={c - 6 * k} cy={c - 6 * k} r={5 * k} fill="#FFFFFF" fillOpacity={0.6} />
      </motion.svg>
      {/* penunjuk berbentuk tetes, berdetak saat melewati pasak */}
      <motion.svg
        width={36 * k}
        height={44 * k}
        viewBox="0 0 36 44"
        className="absolute top-0"
        style={{ left: c - 18 * k, transformOrigin: "50% 30%" }}
        aria-hidden
        initial={false}
        animate={tick ? { rotate: tick.values } : { rotate: 0 }}
        transition={tick ? { duration: SPIN_S, times: tick.times, ease: "easeOut" } : { duration: 0.2 }}
      >
        <path d="M18 41 L4 15 Q4 3 18 3 Q32 3 32 15 Z" fill={CREAM} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
      </motion.svg>
    </div>
  )
}
