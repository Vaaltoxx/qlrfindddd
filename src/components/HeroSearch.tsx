// components/HeroSearch.tsx
"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { FaSearch } from "react-icons/fa"
import ImageUploadButton from "./ImageUploadButton"
import AdvertisementCard from "./AdvertisementCard"

export default function HeroSearch() {
  const cardRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState("")
  const router = useRouter()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return

    let id = null, site = null
    let m = query.match(/item\.taobao\.com\/item\.htm.*?id=(\d+)/)
    if (m) { id = m[1]; site = "taobao" }
    if (!id) { m = query.match(/1688\.com\/.*?offer\/(\d+)/); if (m) { id = m[1]; site = "1688" } }
    if (!id) { m = query.match(/weidian\.com\/.*?itemID=(\d+)/); if (m) { id = m[1]; site = "weidian" } }

    if (id && site) router.push(`/products/${site}-${id}`)
    else router.push(`/products?search=${encodeURIComponent(query.trim())}`)
  }

  // (Ajoute l’animation de carte si besoin, ici laissé pour concision)

  return (
    <section className="hero-section-responsive w-full flex flex-col md:flex-row gap-10 justify-between items-center bg-[#070B0F] py-24 px-8 md:px-45 mt-10 shadow-lg">
      <div className="hero-search-left w-full md:w-2/3 flex flex-col items-start">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-10 tracking-tight" style={{ textShadow: "2px 2px 0 #4453ff" }}>
          Search Products All Platforms
        </h1>
        <form onSubmit={handleSubmit} className="w-full flex  gap-2 bg-[#151c27] rounded-2xl border-2 border-[#22272e] focus-within:border-[#4453ff] p-4 shadow-inner max-w-2xl">
          <input
            type="text"
            placeholder="Enter 1688, Taobao, Weidian link or product name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-white text-lg px-4 py-3 focus:outline-none placeholder:text-gray-400"
          />
          <div className="flex flex-row w-full gap-2 md:w-auto">
            <ImageUploadButton onFileSelected={console.log} className="flex-1 md:flex-none" />
            <button type="submit" className="flex-1 md:flex-none bg-[#4c52fa] hover:bg-[#343cf6] text-white font-bold px-6 py-3 rounded-2xl flex items-center justify-center gap-2 shadow-lg">
              <FaSearch className="text-lg" />
              Search
            </button>
          </div>
        </form>
      </div>
      <AdvertisementCard />
    </section>
  )
}
