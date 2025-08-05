// lib/products.ts

export type Product = {
  id: string
  slug: string
  title: string
  image: string | string[]
  price: number | string
  stock: number
  url: string
  site: string
  // ...autres propriétés si besoin
}

// Fonction SSR côté server component
export async function fetchProducts(category: string): Promise<Product[]> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://tonapi.com"
  const res = await fetch(`${API_URL}/api/products?category=${category}&limit=40&offset=0`, {
    // Pas de credentials côté serveur sauf si tu as une logique d’auth spéciale
    cache: "no-store", // always fresh
  })
  if (!res.ok) return []
  // TODO : adapte le mapping au retour réel de l’API
  const data = await res.json()
  return (data || []).map((p: any, i: number) => ({
    id: p.id || p.item_id || i,
    slug: getSlugFromUrl(p.url || p.h5_url || "#"),
    title: p.title || p.item_name || "No name",
    image: p.image || p.img || "",
    price: p.price || "N/A",
    stock: typeof p.stock === "number" ? p.stock : 0,
    url: p.url || p.h5_url || "#",
    site: getSiteFromUrl(p.url || p.h5_url || "#"),
  }))
}

// Fonctions utilitaires copiées depuis ton code
function getSiteFromUrl(url: string) {
  try {
    const u = new URL(url)
    if (u.hostname.includes("taobao.com")) return "taobao"
    if (u.hostname.includes("1688.com")) return "1688"
    if (u.hostname.includes("weidian.com")) return "weidian"
  } catch {}
  return null
}
function getSlugFromUrl(url: string) {
  try {
    const u = new URL(url)
    const hostname = u.hostname
    const params = new URLSearchParams(u.search)
    let site = "", id = ""
    if (hostname.includes("taobao.com")) {
      site = "taobao"
      id = params.get("id") ?? ""
    } else if (hostname.includes("1688.com")) {
      site = "1688"
      const match = u.pathname.match(/\/offer\/(\d+)\.html/)
      id = match?.[1] ?? ""
    } else if (hostname.includes("weidian.com")) {
      site = "weidian"
      id = params.get("itemID") ?? ""
    }
    if (site && id) return `${site}-${id}`
    return null
  } catch {
    return null
  }
}
