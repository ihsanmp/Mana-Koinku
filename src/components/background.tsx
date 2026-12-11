/** Latar cahaya lembut di belakang semua panel kaca (gradien radial, tanpa filter berat). */
export function GlowBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#ECF0F6_0%,#F8F2EE_100%)]" />
      <div className="absolute -right-[12%] -top-[30%] h-[70vh] w-[50vw] rounded-full bg-[radial-gradient(closest-side,rgb(194_100_63/0.28),transparent)]" />
      <div className="absolute -left-[22%] top-[30%] h-[80vh] w-[55vw] rounded-full bg-[radial-gradient(closest-side,rgb(36_54_95/0.2),transparent)]" />
      <div className="absolute left-[30%] -top-[10%] h-[55vh] w-[45vw] rounded-full bg-[radial-gradient(closest-side,rgb(247_230_222/0.9),transparent)]" />
      <div className="absolute -bottom-[20%] right-[5%] h-[60vh] w-[40vw] rounded-full bg-[radial-gradient(closest-side,rgb(213_218_230/0.9),transparent)]" />
    </div>
  )
}
