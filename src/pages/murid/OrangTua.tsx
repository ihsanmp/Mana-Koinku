import { Smartphone, Lock, ShieldCheck, Flag, ArrowLeft } from "lucide-react"
import { Page, Stage } from "@/components/page"
import { Button } from "@/components/ui/button"
import { navigate } from "@/lib/router"
import { MaskotTip } from "@/components/maskot"

const STEPS = [
  { icon: Smartphone, title: "Pasang kontrol orang tua", body: ["Android: aplikasi Google Family Link.", "iPhone: Setelan › Durasi Layar."] },
  {
    icon: Lock,
    title: "Wajibkan izin untuk setiap pembelian",
    body: ["Play Store: Setelan › Autentikasi › Wajibkan autentikasi untuk pembelian.", "iPhone: Durasi Layar › Batasan Konten & Privasi › Pembelian iTunes & App Store."],
  },
  { icon: ShieldCheck, title: "Batasi gim sesuai usia", body: ["Atur batas rating usia di Play Store atau App Store.", "Periksa gim yang punya fitur koin, spin, atau gacha."] },
  { icon: Flag, title: "Laporkan situs dan aplikasi judi", body: ["Kirim tautannya ke aduankonten.id milik Komdigi.", "Simpan tangkapan layarnya sebagai bukti."] },
]

const SIGNS = [
  "Sering minta uang atau pulsa tanpa alasan jelas",
  "Meminjam uang ke teman",
  'Menyebut kata "maxwin", "spin", atau "jackpot"',
  "Marah atau gelisah saat ponsel diambil",
]

export default function OrangTua() {
  return (
    <Page>
      <div className="grid gap-10 px-4 pb-10 lg:grid-cols-[500px_1fr] xl:px-10 xl:pr-20">
        <Stage className="flex min-h-[calc(100dvh-130px)] flex-col gap-5 p-12">
          <p className="eyebrow text-white/72">Panduan orang tua</p>
          <h1 className="text-[48px] font-extrabold leading-[1.12] text-white">Empat langkah mengatur ponsel anak</h1>
          <p className="text-[17px] leading-[26px] text-white/84">
            Koin, spin, dan taruhan di gim bisa dibeli dengan uang sungguhan. Atur ponselnya supaya setiap pembelian butuh izin Anda.
          </p>
          <hr className="border-white/18" />
          <h2 className="text-[24px] font-extrabold text-white">Tanda yang perlu diwaspadai</h2>
          <ul className="space-y-3">
            {SIGNS.map((s) => (
              <li key={s} className="flex gap-3 text-[17px] leading-[26px] text-white/90">
                <span className="mt-[9px] size-2 shrink-0 rounded-full bg-clay-500" />
                {s}
              </li>
            ))}
          </ul>
          <MaskotTip pose="lindungi" tone="dark" size={80} className="mt-auto pt-2">Ayah, Ibu, bantu aku menjaga koin, ya!</MaskotTip>
          <div className="flex items-start gap-3 rounded-2xl border border-white/18 bg-white/8 px-4 py-3.5 text-[15px] font-semibold text-white/86">
            <Lock size={20} className="mt-0.5 shrink-0" aria-hidden />
            Aplikasi ini tidak memakai uang sungguhan dan tidak mengirim data ke mana pun. Semua tersimpan di laptop ini.
          </div>
        </Stage>
        <div className="flex flex-col gap-5">
          <div className="grid gap-5 md:grid-cols-2">
            {STEPS.map((st, i) => (
              <article key={st.title} className="glass flex flex-col gap-3.5 rounded-[24px] p-7">
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-[14px] bg-navy-900 text-white"><st.icon size={22} aria-hidden /></span>
                  <span className="font-display text-[40px] font-extrabold text-clay-500">0{i + 1}</span>
                </div>
                <h3 className="text-[24px] font-extrabold leading-[30px]">{st.title}</h3>
                {st.body.map((b) => (
                  <p key={b} className="text-[17px] leading-[26px] text-navy-500">{b}</p>
                ))}
              </article>
            ))}
          </div>
          <Button variant="secondary" size="lg" className="self-start" onClick={() => navigate("/")}>
            <ArrowLeft size={20} aria-hidden /> Kembali ke beranda
          </Button>
        </div>
      </div>
    </Page>
  )
}
