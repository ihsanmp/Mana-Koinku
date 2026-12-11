import { useEffect } from "react"
import { AnimatePresence, LayoutGroup, MotionConfig } from "motion/react"
import { useRoute, navigate } from "@/lib/router"
import { isUnlocked } from "@/lib/store"
import { GlowBackground } from "@/components/background"
import { StudentShell } from "@/components/student-shell"
import Beranda from "@/pages/murid/Beranda"
import CobaSendiri from "@/pages/murid/CobaSendiri"
import PercepatWaktu from "@/pages/murid/PercepatWaktu"
import SatuKelas from "@/pages/murid/SatuKelas"
import Hasil from "@/pages/murid/Hasil"
import OrangTua from "@/pages/murid/OrangTua"
import Masuk from "@/pages/guru/Masuk"
import Dasbor from "@/pages/guru/Dasbor"
import AturSimulasi from "@/pages/guru/AturSimulasi"
import SesiKelas from "@/pages/guru/SesiKelas"
import Kuis from "@/pages/guru/Kuis"
import Konten from "@/pages/guru/Konten"
import Pengaturan from "@/pages/guru/Pengaturan"

const MURID: Record<string, () => React.JSX.Element> = {
  "/": Beranda,
  "/coba": CobaSendiri,
  "/waktu": PercepatWaktu,
  "/kelas": SatuKelas,
  "/hasil": Hasil,
  "/ortu": OrangTua,
}
const GURU: Record<string, () => React.JSX.Element> = {
  "/guru/dasbor": Dasbor,
  "/guru/atur": AturSimulasi,
  "/guru/sesi": SesiKelas,
  "/guru/kuis": Kuis,
  "/guru/konten": Konten,
  "/guru/pengaturan": Pengaturan,
}

const TITLES: Record<string, string> = {
  "/": "Ke Mana Koinku?",
  "/coba": "Coba Sendiri · Ke Mana Koinku?",
  "/waktu": "Percepat Waktu · Ke Mana Koinku?",
  "/kelas": "Satu Kelas · Ke Mana Koinku?",
  "/hasil": "Hasil · Ke Mana Koinku?",
  "/ortu": "Untuk Orang Tua · Ke Mana Koinku?",
}

export default function App() {
  const route = useRoute()
  const isGuru = route.startsWith("/guru")
  const unlocked = isUnlocked()

  useEffect(() => {
    if (isGuru && unlocked && route === "/guru") navigate("/guru/dasbor")
    if (!isGuru && !MURID[route]) navigate("/")
    if (isGuru && route !== "/guru" && unlocked && !GURU[route]) navigate("/guru/dasbor")
    document.title = isGuru ? "Panel guru · Ke Mana Koinku?" : TITLES[route] ?? "Ke Mana Koinku?"
  }, [route, isGuru, unlocked])

  let body: React.ReactNode
  if (isGuru) {
    const P = unlocked ? GURU[route] : undefined
    body = P ? <P /> : <Masuk />
  } else {
    const P = MURID[route] ?? Beranda
    body = (
      <StudentShell route={route}>
        <LayoutGroup>
          <AnimatePresence mode="wait" initial={false}>
            <P key={route} />
          </AnimatePresence>
        </LayoutGroup>
      </StudentShell>
    )
  }

  return (
    <MotionConfig reducedMotion="user">
      <GlowBackground />
      {body}
    </MotionConfig>
  )
}
