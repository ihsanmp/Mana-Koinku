// Uji asap (smoke test) end-to-end untuk "Ke Mana Koinku?".
// Membuka build satu-file di Chrome headless, menjalankan alur murid dan guru,
// lalu gagal (exit 1) bila ada error di konsol atau langkah yang tidak cocok.
//
// Pakai:
//   npm run build:single
//   npm run test:smoke                     # cek saja
//   npm run test:smoke -- --shots          # sekaligus simpan tangkapan layar ke docs/screenshots
//
// Chrome dicari di CHROME_PATH, lalu di lokasi umum Linux/macOS/Windows.
import { chromium } from "playwright-core"
import { existsSync, mkdirSync } from "node:fs"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"

const root = resolve(import.meta.dirname, "..")
const file = resolve(root, "dist-single/index.html")
if (!existsSync(file)) {
  console.error("dist-single/index.html belum ada. Jalankan: npm run build:single")
  process.exit(1)
}
const candidates = [
  process.env.CHROME_PATH,
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].filter(Boolean)
const executablePath = candidates.find((p) => existsSync(p))
if (!executablePath) {
  console.error("Chrome/Edge tidak ditemukan. Set CHROME_PATH ke lokasi browser.")
  process.exit(1)
}

const shots = process.argv.includes("--shots")
const outDir = resolve(root, "docs/screenshots")
if (shots) mkdirSync(outDir, { recursive: true })

const url = pathToFileURL(file).href
const browser = await chromium.launch({ executablePath })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on("console", (m) => m.type() === "error" && errors.push(m.text()))
page.on("pageerror", (e) => errors.push("pageerror: " + e.message))
const fails = []
const check = (ok, msg) => (ok ? console.log("  ok  ", msg) : (fails.push(msg), console.log("  GAGAL", msg)))
const go = async (h) => {
  await page.evaluate((x) => (location.hash = x), h)
  await page.waitForTimeout(900)
}
const snap = async (name, opts = {}) => shots && page.screenshot({ path: resolve(outDir, `${name}.png`), ...opts })

await page.goto(url)
await page.evaluate(() => localStorage.clear())
await page.reload()
await page.waitForTimeout(1200)

console.log("Murid")
check((await page.locator("h1").first().innerText()).includes("Koinku"), "Beranda tampil")
check((await page.getByText("89%").count()) > 0, "Peluang bangkrut 200 putaran = 89%")
await snap("01-beranda")
await snap("01b-beranda-penuh", { fullPage: true })

await go("/coba")
await snap("02-coba-sendiri")
for (let i = 0; i < 4; i++) {
  await page.getByRole("button", { name: /Putar|Mulai lagi/ }).first().click()
  await page.waitForTimeout(3200)
}
const status = await page.locator("[role=status]").innerText()
check(/Menang|Kalah/.test(status), "Roda berhenti dan memberi hasil")
check((await page.getByText(/putaran terakhir/).count()) > 0, "Riwayat putaran tercatat")
await snap("02b-coba-sendiri-hasil")

await go("/waktu")
await page.waitForTimeout(2800)
check((await page.getByText(/dari 10/).count()) >= 2, "Percepat Waktu menampilkan ringkasan 10 pemain")
await snap("03-percepat-waktu")

await go("/kelas")
await page.getByRole("button", { name: /Mulai \d+ putaran/ }).click()
await page.waitForTimeout(5200)
const bandarKelas = (await page.getByText(/^\+[\d.]+ koin$/).first().innerText()).replace(/\D/g, "")
check(Number(bandarKelas) > 0, `Satu Kelas selesai, bandar +${bandarKelas}`)
await snap("04-satu-kelas")

await go("/hasil")
const judul = await page.locator("h1").first().innerText()
check(judul.replace(/\D/g, "") === bandarKelas, "Halaman Hasil memakai angka yang sama dengan Satu Kelas")
await snap("05-hasil")

await go("/ortu")
await snap("06-untuk-orang-tua")

console.log("Guru")
await go("/guru")
await snap("A0-masuk-guru")
for (const k of "1234") await page.keyboard.press(k)
await page.waitForTimeout(900)
check(await page.getByRole("heading", { name: "Dasbor" }).isVisible(), "PIN 1234 membuka Dasbor")
await snap("A1-dasbor-kosong")

await go("/guru/atur")
await snap("A2-atur-simulasi")

await go("/guru/sesi")
await page.fill('input[placeholder="5A"]', "5A")
await page.getByRole("button", { name: /Mulai sesi/ }).click()
await page.waitForTimeout(900)
const inputs = page.locator('input[inputmode="numeric"]')
const pre = [9, 12, 15, 13, 7], post = [26, 24, 25, 25, 23]
for (let i = 0; i < 5; i++) {
  await inputs.nth(i * 2).fill(String(pre[i]))
  await inputs.nth(i * 2 + 1).fill(String(post[i]))
}
await page.waitForTimeout(400)
check((await page.getByText("88%").count()) > 0, "Indikator kuis: 40% → 88%")
check((await page.getByText("Target tercapai").count()) > 0, "Target 75% tercapai")
await snap("A4-kuis-indikator")

await go("/guru/sesi")
await snap("A3-sesi-kelas")
await go("/guru/dasbor")
check((await page.getByText("Naik 48 poin").count()) > 0, "Dasbor menghitung kenaikan dari sesi")
await snap("A1-dasbor")
await go("/guru/konten")
await snap("A5-konten-kelas")
await go("/guru/pengaturan")
await snap("A6-pengaturan")

await page.setViewportSize({ width: 390, height: 844 })
await go("/")
const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
check(!overflow, "Tidak ada scroll samping di layar 390px")
await snap("M-beranda-390")

check(errors.length === 0, `Konsol bersih${errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""}`)
await browser.close()
console.log(fails.length ? `\n${fails.length} pemeriksaan gagal.` : "\nSemua pemeriksaan lolos.")
process.exit(fails.length ? 1 : 0)
