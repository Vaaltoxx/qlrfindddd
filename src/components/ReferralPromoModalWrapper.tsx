"use client"

import { useState, useEffect } from "react"
import ReferralPromoModal from "./ReferralPromoModal"

export default function ReferralPromoModalWrapper() {
  const [showReferral, setShowReferral] = useState(false)

  useEffect(() => {
    const key = "referralPopupLastShown"
    const now = Date.now()
    const last = parseInt(window.localStorage.getItem(key) || "0", 10)
    if (!last || now - last > 22 * 60 * 60 * 1000) {
      setTimeout(() => setShowReferral(true), 600)
      window.localStorage.setItem(key, String(now))
    }
  }, [])

  const handleCloseReferral = () => {
    window.localStorage.setItem("referralPopupLastShown", String(Date.now()))
    setShowReferral(false)
  }

  return (
    <ReferralPromoModal open={showReferral} onClose={handleCloseReferral} />
  )
}
