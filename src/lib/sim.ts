// Inti simulasi. Semua angka di aplikasi dihitung dari sini, bukan dikarang.

export type Rules = {
  pWin: number // peluang menang per putaran (0.30–0.50)
  start: number // modal awal (koin)
  bet: number // taruhan per putaran (koin)
}

/**
 * Roda 20 kotak selang-seling: 10 kotak kalah dan 10 kotak menang.
 * Kotak kalah dibuat sedikit lebih lebar supaya luasnya sama dengan peluang kalah
 * (pada 45%: kotak menang 16,2°, kotak kalah 19,8°). Tidak ada kotak yang berdempetan.
 * Kotak ke-0 (kalah) berpusat tepat di atas, dan pusat kotak ke-i selalu di 18 × i derajat.
 */
export type Slice = { start: number; end: number; center: number; win: boolean }
export function wheelSlices(pWin: number): Slice[] {
  const wWin = 36 * pWin
  const wLose = 36 - wWin
  return Array.from({ length: 20 }, (_, i) => {
    const win = i % 2 === 1
    const center = 18 * i
    const half = (win ? wWin : wLose) / 2
    return { start: center - half, end: center + half, center, win }
  })
}

/** Satu putaran: true = menang. */
export const spin = (pWin: number, rnd = Math.random) => rnd() < pWin

/** Generator acak dengan seed (mulberry32) supaya hasil bisa diulang. */
export function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Riwayat saldo satu pemain selama `rounds` putaran. Berhenti saat saldo kurang dari taruhan. */
export function playHistory(r: Rules, rounds: number, rnd = Math.random) {
  let c = r.start
  const h = [c]
  for (let i = 0; i < rounds; i++) {
    if (c >= r.bet) c += spin(r.pWin, rnd) ? r.bet : -r.bet
    h.push(c)
  }
  return h
}

/**
 * Peluang pasti (bukan perkiraan) seorang pemain bangkrut dalam `rounds` putaran,
 * dihitung dengan pemrograman dinamis atas jumlah "unit taruhan" yang dimiliki.
 */
export function ruinProbability(r: Rules, rounds: number) {
  const units = Math.floor(r.start / r.bet)
  if (units <= 0) return 1
  const max = units + rounds + 1
  let dist = new Float64Array(max + 1)
  dist[units] = 1
  for (let s = 0; s < rounds; s++) {
    const next = new Float64Array(max + 1)
    next[0] += dist[0]
    for (let u = 1; u < max; u++) {
      const p = dist[u]
      if (!p) continue
      next[u + 1] += p * r.pWin
      next[u - 1] += p * (1 - r.pWin)
    }
    dist = next
  }
  return dist[0]
}

/** Peluang pasti seorang pemain pulang dengan koin lebih banyak dari modal setelah `rounds` putaran. */
export function profitProbability(r: Rules, rounds: number) {
  const units = Math.floor(r.start / r.bet)
  const max = units + rounds + 1
  let dist = new Float64Array(max + 1)
  dist[units] = 1
  for (let s = 0; s < rounds; s++) {
    const next = new Float64Array(max + 1)
    next[0] += dist[0]
    for (let u = 1; u < max; u++) {
      const p = dist[u]
      if (!p) continue
      next[u + 1] += p * r.pWin
      next[u - 1] += p * (1 - r.pWin)
    }
    dist = next
  }
  let s = 0
  for (let u = units + 1; u <= max; u++) s += dist[u]
  return s
}

/** Rata-rata koin yang hilang per putaran (selama masih bisa bertaruh). */
export const expectedLossPerSpin = (r: Rules) => r.bet * (1 - 2 * r.pWin)

export type Student = { name: string; balance: number }

export const STUDENT_NAMES =
  "Andi Bima Citra Dewi Eka Fajar Gita Hana Ilham Joko Kirana Lutfi Maya Nanda Oki Putri Raka Salsa Tegar Umi Vino Wulan Yoga Zahra Arif Bella Dimas Fitri Galih Intan Jihan Kevin Laras Mira Nico Okta Pandu Rara Sinta Tio".split(
    " ",
  )

export function statusOf(balance: number, r: Rules) {
  if (balance < r.bet) return "bangkrut" as const
  if (balance > r.start) return "untung" as const
  if (balance < r.start) return "rugi" as const
  return "impas" as const
}

/** Ringkasan satu kelas. */
export function summarize(students: Student[], r: Rules) {
  const total = students.length * r.start
  const left = students.reduce((a, s) => a + s.balance, 0)
  const by = { untung: 0, rugi: 0, bangkrut: 0, impas: 0 }
  for (const s of students) by[statusOf(s.balance, r)]++
  return { total, left, bandar: total - left, ...by }
}
