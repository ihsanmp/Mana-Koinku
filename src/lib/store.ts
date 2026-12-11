// Penyimpanan lokal: semua data hanya ada di browser laptop ini (localStorage).
import { useSyncExternalStore } from "react"

export type Settings = {
  pWin: number
  start: number
  bet: number
  rounds: number // putaran di Percepat Waktu
  classRounds: number // putaran di Satu Kelas
  classSize: number
  coinValue: number // rupiah per koin, untuk layar Hasil
  showOdds: boolean
  sound: boolean
}

export type QuizItem = { q: string }
export type Content = {
  quiz: QuizItem[]
  discussion: string[]
  vocab: string[]
}

export type ClassRun = { at: string; size: number; rounds: number; total: number; bandar: number; untung: number; rugi: number; bangkrut: number; luckyNames: string[] }

export type Session = {
  id: string
  kelas: string
  date: string // ISO
  present: number
  modes: string[]
  status: "berjalan" | "selesai" | "draf"
  pre: (number | null)[]
  post: (number | null)[]
  classRun?: ClassRun
}

export type Data = {
  version: 1
  settings: Settings
  content: Content
  pin: string
  target: number // % minimal murid menjawab benar setelah simulasi
  sessions: Session[]
  activeSessionId: string | null
  lastClassRun: ClassRun | null
}

export const DEFAULT_SETTINGS: Settings = {
  pWin: 0.45,
  start: 100,
  bet: 10,
  rounds: 200,
  classRounds: 100,
  classSize: 30,
  coinValue: 1000,
  showOdds: true,
  sound: false,
}

export const DEFAULT_CONTENT: Content = {
  quiz: [
    { q: "Kalau main terus, siapa yang paling untung?" },
    { q: "Peluang menang 45% artinya lebih sering menang atau kalah?" },
    { q: "Kalau baru saja menang, apakah putaran berikutnya pasti menang?" },
    { q: "Teman mengajak meminjam uang untuk membeli koin. Apa yang sebaiknya dilakukan?" },
    { q: 'Apa arti kata "chance"?' },
  ],
  discussion: [
    "Kalau terus bermain, siapa yang paling untung?",
    "Beberapa murid virtual untung. Apakah mereka pintar, atau hanya beruntung?",
    "Temanmu mengajak meminjam uang untuk membeli koin. Apa yang kamu katakan?",
  ],
  vocab: ["win", "lose", "chance", "risk", "borrow", "honest"],
}

const KEY = "kemana-koinku:v1"

const fresh = (): Data => ({
  version: 1,
  settings: { ...DEFAULT_SETTINGS },
  content: structuredClone(DEFAULT_CONTENT),
  pin: "1234",
  target: 75,
  sessions: [],
  activeSessionId: null,
  lastClassRun: null,
})

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return fresh()
    const d = JSON.parse(raw)
    const base = fresh()
    return { ...base, ...d, settings: { ...base.settings, ...d.settings }, content: { ...base.content, ...d.content } }
  } catch {
    return fresh()
  }
}

let state: Data = load()
const listeners = new Set<() => void>()

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* penyimpanan penuh atau diblokir: aplikasi tetap jalan untuk sesi ini */
  }
}

export function getData() {
  return state
}

export function update(fn: (d: Data) => Data | void) {
  const draft = structuredClone(state)
  const res = fn(draft)
  state = (res ?? draft) as Data
  persist()
  listeners.forEach((l) => l())
}

export function useData<T>(sel: (d: Data) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => sel(state),
  )
}

export function resetAll() {
  state = fresh()
  persist()
  listeners.forEach((l) => l())
}

export function exportJSON() {
  return JSON.stringify(state, null, 2)
}

export function importJSON(text: string) {
  const d = JSON.parse(text)
  if (!d || d.version !== 1 || !d.settings) throw new Error("File cadangan tidak dikenali.")
  state = { ...fresh(), ...d }
  persist()
  listeners.forEach((l) => l())
}

export const uid = () => Math.random().toString(36).slice(2, 10)

// Kunci mode guru hanya bertahan selama tab terbuka.
const UNLOCK = "kemana-koinku:guru"
export const isUnlocked = () => sessionStorage.getItem(UNLOCK) === "1"
export const setUnlocked = (v: boolean) => (v ? sessionStorage.setItem(UNLOCK, "1") : sessionStorage.removeItem(UNLOCK))

/** Ringkasan kuis satu sesi (null bila belum lengkap). */
export function quizStats(s: Session) {
  const pre = s.pre.filter((x): x is number => x != null)
  const post = s.post.filter((x): x is number => x != null)
  const n = s.present || 1
  const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / (a.length * n) : null)
  return { pre: avg(pre), post: avg(post) }
}
