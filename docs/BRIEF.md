# Brief proyek: Ke Mana Koinku?

Dokumen ini menjelaskan latar belakang, tujuan, pengguna, isi aplikasi, dan keputusan desain yang sudah diambil. Untuk aturan teknis dan perintah, lihat `CLAUDE.md` di akar repo.

## 1. Latar belakang
Proyek ini dibuat untuk tugas kelompok lintas prodi (Kelompok 9) dengan kasus **"Judi daring di sekolah dasar"**:

> Guru sebuah SD menemukan 6 murid kelas 5–6 bermain gim dengan fitur taruhan dan meminjam uang teman untuk membeli koin. Dinding kelas 5 memiliki retak memanjang dari sudut jendela, dan satu dari dua pintu keluar sering terkunci. Sekolah ini mengajarkan bahasa Inggris sejak kelas 4.

Pertanyaan utama tugasnya: *kontribusi apa yang dapat kamu lakukan jika berada di situasi ini?* Setiap prodi punya keluaran sendiri:

| Prodi | Keluaran |
|---|---|
| Teknik Sipil | Sketsa denah sekolah dengan jalur evakuasi dan titik kumpul, retakan dan pintu yang perlu diperbaiki, daftar periksa keselamatan |
| **Informatika (aplikasi ini)** | Program simulasi yang menunjukkan peluang kalah jika murid terus bertaruh, untuk diperagakan di kelas, dilengkapi panduan pengaturan ponsel bagi orang tua |
| Pendidikan Bahasa Inggris | RPP dua pertemuan kelas 5 dengan cerita pendek tentang kejujuran dan bahaya judi, kosakata kunci, dan lembar kerja |

Presentasi kelompok dinilai pada: masalah kasus, data (angka dan rujukan), dalil dan nilai IRLA, solusi gabungan ketiga prodi, serta pembagian peran.

## 2. Tujuan aplikasi
1. Membuat murid **melihat sendiri** bahwa permainan taruhan dirancang agar pemain kalah dalam jangka panjang, tanpa harus memahami rumus peluang.
2. Memberi guru alat untuk **menjalankan sesi di kelas** dan **mengukur keberhasilannya** (kuis sebelum dan sesudah simulasi sebagai indikator keberhasilan).
3. Memberi orang tua **langkah praktis** untuk mengatur ponsel anak.

## 3. Pengguna dan konteks
- **Murid SD kelas 5–6 (10–12 tahun).** Menonton di proyektor atau mencoba langsung di laptop guru. Bahasa sederhana, angka besar, ikon, dan wajah pada roda supaya makna tidak hanya bergantung pada warna.
- **Guru.** Memegang laptop, menjalankan sesi, mencatat jumlah murid yang menjawab benar (misalnya lewat angkat tangan).
- **Orang tua.** Membaca halaman panduan, biasanya dari layar yang sama atau dibagikan guru.

Keputusan pemilik proyek: **aplikasi lokal di satu perangkat**, tanpa server, tanpa login online, cukup jalan di laptop. Murid tidak bergabung dari perangkat masing-masing.

## 4. Aturan simulasi (bawaan)
- Modal 100 koin, taruhan 10 koin per putaran, peluang menang 45% (kalah 55%). Menang menambah koin sebesar taruhan, kalah mengurangi sebesar taruhan.
- Pemain berhenti ketika koinnya kurang dari taruhan (bangkrut).
- Peluang bangkrut setelah 200 putaran ≈ **89%** (dihitung pasti, bukan perkiraan).
- Semua nilai bisa diubah guru di **Atur Simulasi**; peluang menang dibatasi 30–50%.

## 5. Alur layar
**Murid** (navigasi pil kaca di atas):
1. **Beranda**: judul, roda, tiga angka kunci (45%, 89%, Bandar), lalu tiga kartu mode yang bertumpuk saat di-scroll.
2. **Coba Sendiri**: pilih taruhan, putar roda, saldo dan riwayat 12 putaran terakhir, bar "Kelihatannya 50:50 vs Sebenarnya 45:55". Koin habis → tombol mulai lagi.
3. **Percepat Waktu**: 10 pemain sekaligus, 10/50/200 putaran, garis "Kamu" disorot clay, ringkasan bangkrut/untung, angka pasti di bawahnya.
4. **Satu Kelas**: murid virtual (jumlah mengikuti murid hadir saat sesi berjalan) bermain 100 putaran secara animasi. Uang bandar naik, rekap bangkrut/rugi/untung.
5. **Hasil**: koin yang pindah ke bandar dikonversi ke rupiah (nilai koin bisa diatur) dan ke benda (jajan, buku, bola), plus pertanyaan diskusi dan kosakata.
6. **Untuk Orang Tua**: empat langkah (Family Link/Durasi Layar, izin pembelian, batas usia gim, lapor ke aduankonten.id) dan tanda yang perlu diwaspadai.

**Guru** (ikon gembok di kanan atas → PIN, bawaan `1234`):
1. **Dasbor**: jumlah sesi, murid, rata-rata benar sebelum dan sesudah, grafik per kelas, sesi terakhir, tombol cadangkan data.
2. **Atur Simulasi**: formulir aturan dengan pratinjau roda dan angka yang langsung dihitung.
3. **Sesi Kelas**: mulai sesi (kelas, murid hadir, mode), riwayat sesi, ekspor CSV, hapus sesi.
4. **Kuis & Indikator**: isi jumlah murid yang menjawab benar per soal, sebelum dan sesudah. Indikator rata-rata, status target, soal yang naik paling besar, soal yang perlu diulang, ekspor laporan (cetak/PDF).
5. **Konten Kelas**: ubah soal kuis, pertanyaan diskusi, kosakata.
6. **Pengaturan**: ganti PIN, target indikator (bawaan 75%), cadangkan/pulihkan JSON, hapus semua data.

Alur sesi yang dianjurkan: Sesi Kelas → Mulai sesi → isi kuis awal → Buka layar murid → jalankan mode → kembali lewat gembok → isi kuis akhir → Selesaikan sesi → Ekspor laporan.

## 6. Data
Disimpan di `localStorage` dengan kunci `kemana-koinku:v1` (lihat tipe `Data` di `src/lib/store.ts`):
- `settings`: aturan simulasi
- `content`: soal kuis, pertanyaan diskusi, kosakata
- `pin`, `target`
- `sessions[]`: kelas, tanggal, murid hadir, mode, status, `pre[]`/`post[]` (jumlah benar per soal), `classRun`
- `activeSessionId`, `lastClassRun`

Status buka-kunci guru disimpan di `sessionStorage` (hilang saat tab ditutup).

## 7. Desain
- **Figma** (desain awal murid dan guru, dengan prototipe): https://www.figma.com/design/y4fQoSUKMyE7HeTI4e44xN
- **Tangkapan layar aplikasi terkini**: `docs/screenshots/` (dibuat otomatis oleh `npm run test:smoke -- --shots`). Ini acuan paling akurat; Figma bisa sedikit tertinggal.
- **Tema**: liquid glass, yaitu latar bercahaya lembut, panel kaca terang untuk kontrol dan panel kaca navy ("panggung") untuk visual utama.
- **Palet** dari referensi pemilik proyek: Deep Navy `#13213F`, White `#FFFFFF`, Clay `#C2643F`, dengan turunan yang tercantum di `CLAUDE.md`.
- **Huruf**: Nunito (judul, bulat dan ramah anak), DM Sans (isi).

## 8. Riwayat keputusan penting
| Keputusan | Alasan |
|---|---|
| Navbar memakai LiquidNavbar "Waterline" | Permintaan pemilik proyek (referensi rekaman layar) |
| Tema diubah ke liquid glass | Permintaan pemilik proyek |
| Transisi halaman halus (blur + naik, panel berubah bentuk) | Referensi video pemilik proyek |
| Panel guru dibuat lokal dengan PIN | Pemilik proyek memilih tanpa server dan tanpa login online |
| Label "Kelompok 9 · UII" dihapus dari antarmuka | Permintaan pemilik proyek |
| Roda 9 menang/11 kalah sama lebar → **20 kotak selang-seling, kotak kalah lebih lebar** | Versi lama memiliki dua pasang kotak kalah berdempetan yang terlihat seperti salah gambar. Versi baru tetap 45%, tanpa dobel, dan "kotak kalah lebih lebar" menjadi bahan diskusi |
| Gaya roda **stiker ekspresi** (konsep I) | Dipilih pemilik proyek dengan mempertimbangkan target anak-anak |
| Wajah kalah memakai mata "×", bukan cemberut | Senyum yang terbalik saat roda berputar terlihat seperti cemberut dan membingungkan anak |
| Teks kecil di atas clay memakai `clay-600` | Kontras clay-500 dengan putih hanya 4,06:1 |
| Logo bergambar dan maskot koin bernama **Mana Koinku**, muncul dengan balon ucapan di setiap layar murid | Permintaan pemilik proyek, supaya tampilan lebih menarik untuk anak. Maskot menjelaskan apa yang terjadi, tidak merayakan kemenangan |
| Tombol "tebal" ala mainan dan pola titik di panggung navy | Membuat tampilan lebih ramah anak tanpa menambah efek yang membuat taruhan terasa seru |

## 9. Batasan yang diketahui
- Data hanya ada di satu browser. Membuka file HTML langsung dan `npm run dev` memakai penyimpanan terpisah.
- Jalur menu di Panduan Orang Tua (Play Store, Durasi Layar) perlu dicek di ponsel asli, karena nama menu bisa berbeda per versi.
- Konversi rupiah adalah contoh (bawaan 1 koin = Rp1.000) dan ditandai "Contoh" di layar.
- Shader LiquidNavbar memakai WebGL; di perangkat tanpa WebGL, komponen otomatis memakai tetesan CSS.

## 10. Ide lanjutan (belum dikerjakan)
- Mode "Buktikan sendiri": murid menarik roda dengan mouse atau jari (lempar dengan momentum).
- Sorotan derajat kotak hasil setelah roda berhenti ("Kotak kalah: 19,8°").
- Laporan PDF yang dirancang khusus (saat ini memakai cetak browser).
- Pemilih bahasa Inggris untuk dipakai bersama RPP prodi PBI.
- PWA/offline installer agar bisa dipasang seperti aplikasi.
