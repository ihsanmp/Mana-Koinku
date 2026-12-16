# CLAUDE.md — Ke Mana Koinku?

Panduan kerja untuk Claude Code di repo ini. Baca juga `docs/BRIEF.md` untuk latar belakang proyek dan alasan di balik keputusan desain.

## Apa ini
Aplikasi web edukasi untuk murid SD kelas 5–6 yang membuktikan lewat simulasi bahwa taruhan selalu menguntungkan bandar. Ada dua sisi:
- **Layar murid**: Beranda, Coba Sendiri (roda), Percepat Waktu (grafik 10 pemain), Satu Kelas (murid virtual), Hasil, Untuk Orang Tua.
- **Panel guru** (dikunci PIN): Dasbor, Atur Simulasi, Sesi Kelas, Kuis & Indikator, Konten Kelas, Pengaturan.

**Lokal sepenuhnya**: tanpa server, tanpa akun, tanpa internet. Data di `localStorage`. Target utamanya laptop guru yang disambungkan ke proyektor (1440×900), tapi harus tetap rapi di 390px.

## Perintah
```bash
npm install
npm run dev            # http://localhost:5173
npx tsc -b             # cek tipe (wajib bersih sebelum selesai)
npm run build          # dist/
npm run build:single   # dist-single/index.html — satu file yang bisa dibuka dengan klik dua kali
npm run test:smoke     # uji end-to-end di Chrome headless (butuh build:single dulu)
npm run test:smoke -- --shots   # sekaligus perbarui docs/screenshots/*.png
```
Kalau Chrome tidak ditemukan, set `CHROME_PATH`. Setelah mengubah UI, jalankan `build:single` + `test:smoke` dan lihat tangkapan layarnya.

File yang diserahkan ke pengguna adalah `Ke Mana Koinku.html` (salinan `dist-single/index.html`). Perbarui salinannya setiap kali build ulang untuk dirilis.

## Stack
React 19 + TypeScript (strict) + Vite 7 + Tailwind CSS v4 (`@tailwindcss/vite`, token di `@theme` dalam `src/index.css`) + Motion (`motion/react`) + lucide-react. Struktur shadcn: alias `@/` → `src/`, komponen dasar di `src/components/ui`, `components.json` tersedia. Huruf dibundel lewat `@fontsource-variable` (Nunito untuk judul, DM Sans untuk isi).

## Peta kode
```
src/App.tsx                     router hash (#/...), pemisah murid vs guru, transisi halaman
src/lib/sim.ts                  SEMUA logika peluang: roda, riwayat pemain, peluang bangkrut pasti (DP)
src/lib/store.ts                state global + localStorage (kunci "kemana-koinku:v1"), tipe Data/Session
src/lib/router.ts               useRoute(), navigate()
src/lib/utils.ts                cn(), format angka/rupiah/tanggal, downloadFile, useViewportWidth
src/components/ui/button.tsx    tombol (primary=clay, secondary=kaca, dark, ghost, danger)
src/components/ui/liquid-glass-navbar.tsx   LiquidNavbar pihak ketiga ("Waterline") — lihat catatan di bawah
src/components/wheel.tsx        roda gaya stiker + animasi putar + detak penunjuk
src/components/page.tsx         <Page> (transisi), <Stage> (panel kaca navy, layoutId "panggung"), <Overline>
src/components/maskot.tsx       <Maskot>, <MaskotTip> (maskot + balon ucapan), <LogoImage>; aset di src/assets/
src/components/student-shell.tsx, guru-shell.tsx   kerangka dua sisi
src/pages/murid/*, src/pages/guru/*                 halaman
scripts/smoke.mjs               uji asap Playwright
```

## Aturan produk (jangan dilanggar)
1. **Tidak pernah memakai uang sungguhan** dan tidak mengirim data ke mana pun. Jangan menambah analytics, CDN, font online, atau request jaringan. Aplikasi harus tetap jalan dari `file://` tanpa internet.
2. **Jangan membuat taruhan terasa seru.** Tidak ada efek jackpot, kerlap-kerlip, hujan koin, atau suara kemenangan. Kesenangan datang dari tokoh/desain, bukan dari sensasi menang.
3. **Semua angka dihitung, bukan dikarang.** Persentase bangkrut memakai `ruinProbability()` (pemrograman dinamis, pasti). Satu Kelas dan Hasil harus memakai run yang sama (`lastClassRun`).
4. **Peluang menang dibatasi 30–50%** di Atur Simulasi. Di atas 50% simulasinya jadi tidak jujur.
5. Bahasa antarmuka: **Bahasa Indonesia** untuk anak dan guru. Kosakata "Words to know" boleh bahasa Inggris (bagian RPP).
6. Jangan memasang data contoh/palsu di produk. Layar kosong memakai empty state.

## Roda (penting)
- 20 kotak **selang-seling**: indeks genap = kalah (clay, wajah mata ×), ganjil = menang (putih, wajah senyum).
- Lebar kotak mengikuti peluang: menang `36·p` derajat, kalah `36·(1−p)` derajat. Pusat kotak ke-i selalu di `18·i` derajat, kotak 0 tepat di atas. Lihat `wheelSlices()` di `sim.ts`.
- Putaran: hasil diundi dulu (`spin(pWin)`), lalu dipilih kotak acak dengan jenis yang sama dan roda diputar ke sana (5 putaran + sisa). Rotasi searah jarum jam; kotak di bawah penunjuk adalah kotak dengan sudut ≡ −rotasi.
- Wajah kalah memakai mata "×" supaya tetap terbaca saat terbalik. Jangan kembali ke wajah cemberut.
- Detak penunjuk dihitung dari pasak yang lewat (`tick` di `wheel.tsx`); hormati `useReducedMotion`.

## Maskot "Mana Koinku"
- Logo dan maskot dari pemilik proyek: `src/assets/logo.webp` (maskot + tulisan navy, **hanya untuk latar terang**) dan 10 pose di `src/assets/maskot/*.webp` (transparan, tinggi 360px). Pilih pose lewat `<Maskot pose=…>`; daftar pose dan kapan dipakai ada di komentar `POSES` dalam `maskot.tsx`. Favicon = pose `kepala`, disematkan base64 di `index.html`.
- Di atas panel navy, pakai `<Maskot sticker />` (tepi putih ala stiker) supaya garis navy maskot tetap terbaca.
- Maskot **menjelaskan, bukan merayakan**. Saat murid menang, maskot memakai pose `pikir` dan mengingatkan bahwa menang sekali tidak berarti terus menang. Angka di balon ucapan harus berasal dari variabel yang dihitung, sama seperti teks lain.
- Balon ucapan memakai `aria-live`, **jangan `role="status"`**: uji asap membaca `[role=status]` sebagai pengumuman hasil roda dan harus unik.
- Saat bicara ke murid, pakai "koinmu". "Koinku" hanya dipakai untuk nama dan judul.

## Gaya visual
- Palet (token Tailwind): `navy-900 #13213F`, `navy-700 #24365F`, `navy-500 #5A6787`, `navy-200 #D5DAE6`, `navy-50 #F2F4F8`, `clay-500 #C2643F`, `clay-600 #A9532F`, `clay-100 #F7E6DE`, putih.
- Kontras: clay-500 di atas putih hanya untuk teks besar (≥18,66px tebal) dan angka besar. Teks kecil berwarna clay atau teks putih kecil di atas clay → pakai `clay-600`.
- Tema *liquid glass*: kelas `.glass` (kaca terang), `.glass-dark` (kaca navy), `.glass-chip`. Latar bercahaya di `components/background.tsx`.
- Label kecil berhuruf kapital memakai kelas **`.eyebrow`** (jangan namai `overline`, karena bentrok dengan utilitas Tailwind `overline` = garis di atas teks).
- Tombol primary/secondary bergaya "tebal" (kelas `.chunky`: alas bawah lewat `--chunk`, turun 3px saat ditekan). Panggung navy punya pola titik halus (`.dots-dark`, di belakang konten).
- Gerak: ikuti prinsip Emil Kowalski. Tombol `.press` (scale 0.97 saat ditekan), kartu `.lift`, ease-out kuat `cubic-bezier(0.23,1,0.32,1)`, durasi UI < 300ms (kecuali putaran roda 2,6s dan transisi panel). `MotionConfig reducedMotion="user"` sudah dipasang di App.

## Jebakan yang sudah pernah terjadi
- **Selector `useData` harus stabil.** `update()` meng-clone seluruh state, jadi objek seperti `d.settings` berganti identitas di setiap update. Jangan mengembalikan array/objek baru dari selector (misalnya `[...d.sessions].sort()`); ambil referensi lalu `useMemo`. Untuk `useMemo` yang mengacak data, jadikan **nilai primitif** sebagai dependensi (`s.pWin, s.start, s.bet`), bukan objek `s`, supaya hasil tidak teracak ulang saat store berubah.
- **CSS LiquidNavbar tidak berlapis (unlayered)**, jadi mengalahkan utilitas Tailwind seperti `hidden` pada elemen `.nimbus-nav`. Untuk menyembunyikan atau mengatur tata letak navbar, bungkus dengan `<div>` lalu beri kelas pada pembungkusnya.
- Dua `LiquidNavbar` dirender (lebar penuh dan ringkas). Masing-masing membuat konteks WebGL; jangan menambah lebih banyak.
- `NAVIGATE` ke halaman yang sama tidak berlaku di router hash; `navigate()` mengabaikannya. Untuk query (`#/guru/kuis?id=...`) set `location.hash` langsung.
- Ekspor laporan memakai `window.print()` dengan gaya `@media print` di `index.css` (`.no-print`, `.print-only`).

## LiquidNavbar
`src/components/ui/liquid-glass-navbar.tsx` disalin apa adanya dari komponen "Nimbus UI · Liquid Navbar — Waterline" (oleh guglielmogiannattasio.it). Perubahan kita hanya: warna teks (`--n-fg`, `--n-fg-soft`) dan cincin fokus ke palet. Shader air (warna biru/iridescent) dibiarkan. Kalau perlu mengubah perilakunya, buat pembungkus atau prop baru, jangan mengubah logika fisikanya.

## Definisi selesai
- `npx tsc -b` bersih, `npm run build:single` sukses, `npm run test:smoke` lolos semua.
- Lihat tangkapan layar di 1440×900 dan 390px: tidak ada teks terpotong, tumpang tindih, atau scroll samping.
- Konsol browser tanpa error.
- Kalau mengubah rumus atau aturan simulasi, perbarui juga teks penjelasan di layar yang menyebut angkanya.
