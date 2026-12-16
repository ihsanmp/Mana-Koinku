# Ke Mana Koinku?

Simulasi peluang untuk murid kelas 5–6 yang membuktikan bahwa taruhan selalu menguntungkan bandar. Dilengkapi panel guru untuk mengatur simulasi, menjalankan sesi kelas, dan mencatat kuis sebelum dan sesudah sebagai indikator keberhasilan.

Aplikasi ini **lokal sepenuhnya**: tidak butuh server, akun, atau internet. Semua data tersimpan di browser laptop yang dipakai.

## Cara menjalankan

### Cara cepat (tanpa instal apa pun)
Buka file **`Ke Mana Koinku.html`** dengan klik dua kali. Aplikasi langsung jalan di Chrome, Edge, atau Firefox, termasuk saat laptop tidak tersambung internet.

### Pasang seperti aplikasi di Windows
Jalankan sekali dari folder proyek di PowerShell:

```powershell
.\scripts\pasang-windows.ps1
```

Skrip ini membuat pintasan **Ke Mana Koinku** berikon maskot di Desktop dan Start Menu. Pintasan membuka aplikasi di jendela Chrome (atau Edge) tersendiri, tanpa tab dan bilah alamat. Tidak butuh hak admin dan tidak mengunduh apa pun. Pintasan menunjuk ke `Ke Mana Koinku.html` di folder ini, jadi build baru langsung terpakai. Untuk mencopot: `.\scripts\pasang-windows.ps1 -Copot`.

### Dari kode sumber (untuk mengembangkan)
Butuh Node.js 20 atau lebih baru.

```bash
npm install
npm run dev            # buka http://localhost:5173
npm run build          # hasil di folder dist/
npm run build:single   # satu file HTML di dist-single/index.html
npm run test:smoke     # uji end-to-end di Chrome (setelah build:single)
```

Untuk pengembang dan Claude Code: baca `CLAUDE.md` (aturan kerja) dan `docs/BRIEF.md` (latar belakang dan keputusan desain). Tangkapan layar terkini ada di `docs/screenshots/`.

## Panel guru
- Klik ikon gembok di kanan atas layar murid.
- **PIN awal: `1234`.** Segera ganti di menu **Pengaturan**.
- Alur sesi: **Sesi Kelas → Mulai sesi** → isi kuis awal → **Buka layar murid** → jalankan mode → kembali lewat ikon gembok → isi kuis akhir → **Selesaikan sesi**.
- **Kuis & Indikator → Ekspor laporan** membuka jendela cetak. Pilih "Simpan sebagai PDF".
- **Sesi Kelas → Ekspor CSV** untuk diolah di Excel atau Google Sheets.

## Data
- Tersimpan di `localStorage` browser dengan kunci `kemana-koinku:v1`.
- Data hilang kalau riwayat atau data situs browser dibersihkan. Pakai **Pengaturan → Cadangkan ke file** secara berkala, dan **Pulihkan dari file** untuk memindahkan data ke laptop lain.
- Data di file HTML yang dibuka langsung dan data di `npm run dev` terpisah, karena alamatnya berbeda.

## Isi aplikasi
**Layar murid:** Beranda, Coba Sendiri (roda 20 kotak), Percepat Waktu (grafik 10 pemain), Satu Kelas (murid virtual), Hasil (konversi ke rupiah dan pertanyaan diskusi), Untuk Orang Tua.

**Panel guru:** Dasbor, Atur Simulasi, Sesi Kelas, Kuis & Indikator, Konten Kelas, Pengaturan.

Semua angka dihitung dari aturan permainan. Peluang bangkrut di Beranda dan Percepat Waktu dihitung pasti dengan pemrograman dinamis (`src/lib/sim.ts`), bukan perkiraan.

## Teknologi
- React 19, TypeScript, Vite
- Tailwind CSS v4, struktur folder shadcn (`src/components/ui`, alias `@/`, `components.json`)
- Motion untuk transisi antarhalaman, panel kaca yang berubah bentuk, roda, dan grafik
- `LiquidNavbar` ("Waterline", oleh guglielmogiannattasio.it) di `src/components/ui/liquid-glass-navbar.tsx`. Hanya warna teks dan cincin fokus yang disesuaikan ke palet.
- Huruf Nunito dan DM Sans ikut dibundel (`@fontsource-variable`), jadi tetap tampil benar tanpa internet.

### Kenapa `src/components/ui`?
Komponen gaya shadcn mengandalkan alias `@/components/ui`. Menaruh komponen di folder itu membuat perintah `npx shadcn add ...` dan impor seperti `@/components/ui/liquid-glass-navbar` langsung bekerja tanpa mengubah jalur.

## Palet
| Nama | Hex | Pemakaian |
|---|---|---|
| Deep Navy | `#13213F` | Teks utama, panel kaca gelap |
| White | `#FFFFFF` | Latar dan panel kaca terang |
| Clay | `#C2643F` | Tombol utama dan angka besar (teks besar saja, kontras 4,06:1) |
| Clay gelap | `#A9532F` | Teks kecil berwarna clay (kontras 5,3:1) |

## Struktur
```
src/
  App.tsx                 rute murid dan guru
  lib/sim.ts              logika simulasi dan peluang
  lib/store.ts            penyimpanan lokal, sesi, kuis
  components/ui/          Button, LiquidNavbar
  components/             roda, kartu angka, latar cahaya, cangkang halaman
  pages/murid/            6 layar murid
  pages/guru/             7 layar panel guru
```
