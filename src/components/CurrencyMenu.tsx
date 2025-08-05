"use client"

import { useState, useRef, useEffect, useContext } from "react"
import { FaChevronDown } from "react-icons/fa"
import { CurrencyContext, currencies } from "@/context/CurrencyContext"

export default function CurrencyMenu() {
  const [open, setOpen] = useState(false)
  const { currency, setCurrency } = useContext(CurrencyContext)
  const selected = currencies[currency] || currencies.CNY
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false)
    }
    if (open) document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [open])

  return (
    <div ref={menuRef} className="relative currency-menu">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 border border-[#24272b] rounded-md px-3 py-1 text-white hover:bg-[#24272b] transition font-semibold bg-transparent"
      >
        <span className="currency-icon text-md">{selected.icon}</span>
        <span className="currency-text">{currency}</span>
        <FaChevronDown className={`ml-1 text-xs transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-44 bg-[#101723] border border-[#232832] shadow-xl z-50 rounded-md overflow-hidden animate-fadeIn">
          {Object.entries(currencies).map(([code, cur]) => (
            <button
              type="button"
              key={code}
              onClick={() => {
                setCurrency(code as keyof typeof currencies)
                setOpen(false)
              }}
              className={`flex w-full items-center gap-3 px-4 py-2 text-left text-white hover:bg-[#23294a] transition
                ${code === currency ? "bg-[#23294a] font-bold" : ""}`}
            >
              <span className="text-base">{cur.icon}</span>
              <span>{cur.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
