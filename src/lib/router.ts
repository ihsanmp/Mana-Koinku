// Router berbasis hash (#/...) supaya aplikasi tetap jalan saat dibuka langsung dari file.
import { useSyncExternalStore } from "react"

const get = () => (location.hash.replace(/^#/, "") || "/").split("?")[0]

export function useRoute() {
  return useSyncExternalStore(
    (l) => {
      window.addEventListener("hashchange", l)
      return () => window.removeEventListener("hashchange", l)
    },
    get,
  )
}

export function navigate(to: string) {
  if (get() === to) return
  location.hash = to
  window.scrollTo({ top: 0 })
}
