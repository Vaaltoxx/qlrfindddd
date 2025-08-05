"use client"

import { useRef } from "react"
import Image from "next/image"

export default function AdvertisementCard() {
  const cardRef = useRef<HTMLDivElement>(null)
  const requestRef = useRef<number | null>(null)

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current
    if (!card) return

    const rect = card.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2

    const rotateX = -((y - centerY) / centerY) * 10
    const rotateY = ((x - centerX) / centerX) * 10

    if (requestRef.current) cancelAnimationFrame(requestRef.current)
    requestRef.current = requestAnimationFrame(() => {
      card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`
      card.style.transition = "transform 0.1s ease"
      card.style.willChange = "transform"
    })
  }

  const handleMouseLeave = () => {
    const card = cardRef.current
    if (!card) return

    card.style.transition = "transform 0.4s ease"
    card.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)"
    card.style.willChange = "auto"
  }

  return (
    <div className="_heroadvertissement w-full md:w-1/3 flex flex-col items-end" style={{ perspective: "1000px" }}>
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative w-full bg-gradient-to-br from-[#16a34a] to-[#3b836b] rounded-xl shadow-2xl px-8 py-7 group transition-transform duration-300"
      >
        <span
          className="absolute top-3 right-6 bg-[#1b4632]/90 text-xs px-4 py-1 rounded-full text-white font-semibold shadow hover:bg-[#22704e]/90 cursor-pointer transition-all duration-200"
        >
          Advertisement
        </span>
        <div className="flex gap-5 items-start mt-8">
          <div className="flex-shrink-0">
            <Image
              src="/lovegobuylogo.png"
              alt="LoveGoBuy Logo"
              width={80}
              height={80}
              className="w-20 h-20 object-cover rounded-xl shadow-lg bg-white p-2"
              priority
            />
          </div>
          <div>
            <span className="block text-white font-extrabold text-2xl leading-tight">LoveGoBuy</span>
            <span className="block text-white/90 mt-1 text-lg">
              5 Years in industry!
              <br />
              $250 Shipping coupons for new users!
            </span>
          </div>
        </div>
        <a
          href="https://www.lovegobuy.com/?invite_code=ZWP99P"
          className="block mt-8 bg-[#212d26] text-[#27e374] font-bold rounded-b-lg text-center py-3 shadow-md transition duration-200 hover:bg-[#224e37] hover:text-[#50fa9c] hover:scale-105 active:scale-95 text-lg"
          target="_blank"
          rel="noopener noreferrer"
        >
          Register&nbsp;<span className="text-xs">↗</span>
        </a>
      </div>
    </div>
  )
}
