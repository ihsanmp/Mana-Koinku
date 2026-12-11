import { useState } from "react"
import { Check, Plus, Trash2, X } from "lucide-react"
import { GuruShell, Card } from "@/components/guru-shell"
import { Button } from "@/components/ui/button"
import { DEFAULT_CONTENT, update, useData, type Content } from "@/lib/store"

export default function Konten() {
  const saved = useData((d) => d.content)
  const [c, setC] = useState<Content>(saved)
  const [word, setWord] = useState("")
  const [flash, setFlash] = useState(false)
  const dirty = JSON.stringify(c) !== JSON.stringify(saved)

  const save = () => {
    const clean: Content = { quiz: c.quiz.filter((x) => x.q.trim()), discussion: c.discussion.filter((x) => x.trim()), vocab: c.vocab }
    update((d) => {
      d.content = clean
      // jaga panjang isian kuis tiap sesi tetap sesuai jumlah soal
      d.sessions.forEach((s) => {
        s.pre = clean.quiz.map((_, i) => s.pre[i] ?? null)
        s.post = clean.quiz.map((_, i) => s.post[i] ?? null)
      })
    })
    setC(clean)
    setFlash(true)
    setTimeout(() => setFlash(false), 1600)
  }

  const area = "glass min-h-[52px] w-full resize-none rounded-[14px] bg-white/80 px-4 py-3 text-[17px] leading-[24px] outline-none focus:border-clay-500"

  return (
    <GuruShell
      route="/guru/konten"
      title="Konten Kelas"
      sub="Soal kuis, pertanyaan diskusi, dan kosakata bahasa Inggris."
      actions={
        <>
          <Button variant="secondary" onClick={() => setC(structuredClone(DEFAULT_CONTENT))}>Kembalikan bawaan</Button>
          <Button onClick={save} disabled={!dirty && !flash}>{flash ? <><Check size={20} aria-hidden /> Tersimpan</> : "Simpan"}</Button>
        </>
      }
    >
      <div className="grid flex-1 gap-5 xl:grid-cols-2">
        <Card className="flex flex-col gap-3">
          <h2 className="text-[24px] font-extrabold">Soal kuis sebelum dan sesudah</h2>
          <p className="text-[15px] text-navy-500">Soal yang sama dipakai sebelum dan sesudah simulasi supaya kenaikannya bisa dibandingkan.</p>
          {c.quiz.map((item, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="mt-2.5 grid size-8 shrink-0 place-items-center rounded-full bg-navy-900 text-[15px] font-semibold text-white">{i + 1}</span>
              <textarea rows={2} value={item.q} onChange={(e) => setC({ ...c, quiz: c.quiz.map((x, j) => (j === i ? { q: e.target.value } : x)) })} className={area} aria-label={`Soal ${i + 1}`} />
              <button className="press mt-1.5 grid size-10 shrink-0 place-items-center rounded-[10px] border border-navy-200 bg-white/70" onClick={() => setC({ ...c, quiz: c.quiz.filter((_, j) => j !== i) })} aria-label={`Hapus soal ${i + 1}`}><Trash2 size={16} aria-hidden /></button>
            </div>
          ))}
          {c.quiz.length < 10 && (
            <Button variant="secondary" size="sm" className="self-start" onClick={() => setC({ ...c, quiz: [...c.quiz, { q: "" }] })}><Plus size={16} aria-hidden /> Tambah soal</Button>
          )}
        </Card>
        <div className="flex flex-col gap-5">
          <Card className="flex flex-col gap-3">
            <h2 className="text-[24px] font-extrabold">Pertanyaan diskusi</h2>
            <p className="text-[15px] text-navy-500">Tampil di layar Hasil. Pertanyaan kedua otomatis menyebut nama murid virtual yang untung.</p>
            {c.discussion.map((q, i) => (
              <textarea key={i} rows={2} value={q} onChange={(e) => setC({ ...c, discussion: c.discussion.map((x, j) => (j === i ? e.target.value : x)) })} className={area} aria-label={`Pertanyaan diskusi ${i + 1}`} />
            ))}
          </Card>
          <Card className="flex flex-col gap-3">
            <h2 className="text-[24px] font-extrabold">Words to know</h2>
            <div className="flex flex-wrap gap-2">
              {c.vocab.map((w) => (
                <span key={w} className="flex items-center gap-1.5 rounded-full border border-navy-200 bg-navy-50 py-1.5 pl-3.5 pr-2 text-[15px] font-semibold">
                  {w}
                  <button onClick={() => setC({ ...c, vocab: c.vocab.filter((x) => x !== w) })} aria-label={`Hapus ${w}`} className="grid size-6 place-items-center rounded-full hover:bg-navy-200"><X size={14} aria-hidden /></button>
                </span>
              ))}
            </div>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                const w = word.trim().toLowerCase()
                if (w && !c.vocab.includes(w)) setC({ ...c, vocab: [...c.vocab, w] })
                setWord("")
              }}
            >
              <input value={word} onChange={(e) => setWord(e.target.value)} placeholder="Tambah kata, misalnya luck" className="glass h-11 flex-1 rounded-[14px] bg-white/80 px-4 text-[16px] outline-none" aria-label="Kata baru" />
              <Button type="submit" variant="secondary" size="sm">Tambah</Button>
            </form>
          </Card>
        </div>
      </div>
    </GuruShell>
  )
}
