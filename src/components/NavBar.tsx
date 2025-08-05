"use client"

import { useState, useContext } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { FaTruck, FaSearch, FaBars, FaTimes, FaChevronDown } from "react-icons/fa"
import CurrencyMenu from "./CurrencyMenu"
import NavImageUploadButton from "./NavImageUploadButton"
import { AuthContext } from "@/context/AuthContext" // adapte le chemin si besoin

export default function Navbar() {
  const [query, setQuery] = useState("")
  const router = useRouter()
  const { user, logout } = useContext(AuthContext)
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "" // côté client, obligatoire

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    let id = null, site = null
    let m = query.match(/item\.taobao\.com\/item\.htm.*?id=(\d+)/)
    if (m) { id = m[1]; site = "taobao" }
    if (!id) { m = query.match(/1688\.com\/.*?offer\/(\d+)/); if (m) { id = m[1]; site = "1688" } }
    if (!id) { m = query.match(/weidian\.com\/.*?itemID=(\d+)/); if (m) { id = m[1]; site = "weidian" } }

    if (id && site) {
      router.push(`/products/${site}-${id}`)
    } else {
      router.push(`/products?search=${encodeURIComponent(query.trim())}`)
    }
    setMobileMenuOpen(false)
  }

  return (
    <header className="fixed top-0 w-full z-50 animate-fade-in">
      <nav className="bg-[#0E161D] px-6 md:px-45 h-14 flex items-center justify-between">
        {/* Left: Logo */}
        <div className="flex items-center gap-2">
          <a href="/" className="flex items-center gap-2">
            <Image src="/qlrlogo.png" alt="Logo" width={40} height={40} className="w-8 sm:w-10" priority />
            <span className="navbar-logo-text text-white text-lg sm:text-xl font-semibold">QLRFind</span>
          </a>
          {/* Discord badge optionnel */}
          {/* <a
            href="https://discord.gg/K9NQSxmpxn"
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1"
          >
            <Image src="/discordbutton.png" alt="Discord" width={24} height={24} className="w-5 h-5 sm:w-6 sm:h-6 hover:scale-110" />
          </a> */}
        </div>

        {/* Center: Search bar (desktop only) */}
        <form className="hidden md:flex flex-1 justify-center" onSubmit={handleSubmit}>
          <div className="relative w-full max-w-md">
            <input
              placeholder="Enter 1688, Taobao, Weidian link or QC Finds"
              name="url"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-[#181d25] text-sm text-gray-200 rounded-2xl border border-[#24272b] py-2 pl-4 pr-36 focus:outline-none focus:border-[#4453ff]"
            />
            <div className="absolute right-28 top-1/2 -translate-y-1/2">
              <NavImageUploadButton onFileSelected={(file) => console.log(file)} />
            </div>
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-4 py-1 rounded-xl bg-[#3b42fa] text-white font-semibold text-sm"
            >
              <FaSearch />
              Search
            </button>
          </div>
        </form>

        {/* Right: Desktop menu */}
        <div className="hidden md:flex items-center gap-3">
          <a
            href="/tracking"
            className="tracking-btn flex items-center gap-2 border border-[#24272b] rounded-md px-3 py-1 text-white hover:bg-[#24272b]"
          >
            <FaTruck />
            <span className="tracking-text font-semibold">Tracking</span>
          </a>
          <CurrencyMenu />
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-1"
              >
                <Image
                  src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`}
                  alt="avatar"
                  width={32}
                  height={32}
                  className="w-8 h-8 rounded-full"
                />
                <span className="username-text text-white font-semibold">{user.username}</span>
                <FaChevronDown className={`ml-1 text-xs text-white transition-transform ${menuOpen ? "rotate-180" : ""}`} />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-32 bg-[#181d25] border border-[#24272b] rounded-md shadow-lg">
                  <a
                    href="/profile"
                    className="block px-4 py-2 text-sm text-white hover:bg-[#24272b]"
                    onClick={() => setMenuOpen(false)}
                  >
                    Profile
                  </a>
                  <button
                    onClick={() => {
                      logout()
                      setMenuOpen(false)
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-white hover:bg-[#24272b]"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <a
              href={`${API_URL}/auth/discord`}
              className="border border-[#24272b] rounded-md px-4 py-1 text-white font-semibold hover:bg-[#24272b]"
            >
              Login/Signup
            </a>
          )}
        </div>

        {/* Hamburger (mobile) */}
        <div className="md:hidden">
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-white text-2xl">
            {mobileMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#181d25] px-6 py-4 flex flex-col gap-4 border-t border-[#24272b]">
          <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <input
              type="text"
              placeholder="Enter 1688, Taobao, Weidian link or QC Finds"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-[#0E161D] text-sm text-gray-200 rounded-xl border border-[#24272b] py-2 px-4"
            />
            <NavImageUploadButton onFileSelected={(file) => console.log(file)} />
            <button
              type="submit"
              className="mt-2 flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#3b42fa] text-white font-semibold text-sm"
            >
              <FaSearch />
              Search
            </button>
          </form>

          <a href="/tracking" className="text-white">Tracking</a>
          {user ? (
            <>
              <a href="/profile" className="text-white">Profile</a>
              <button onClick={logout} className="text-white text-left">Logout</button>
            </>
          ) : (
            <a href={`${API_URL}/auth/discord`} className="text-white">Login/Signup</a>
          )}

          <div className="pt-2 border-t border-[#24272b]">
            <CurrencyMenu />
          </div>
        </div>
      )}
    </header>
  )
}
