import React, { useEffect } from "react"

type ReferralPromoModalProps = {
  open: boolean
  onClose: () => void
}

export default function ReferralPromoModal({ open, onClose }: ReferralPromoModalProps) {
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden"
    else document.body.style.overflow = ""
    return () => { document.body.style.overflow = "" }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      {/* Fond pulsant */}
      <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#232940]/60 via-[#373fad]/40 to-[#181f2a]/70 blur-2xl opacity-70 pointer-events-none" />
      <div className="relative bg-gradient-to-br from-[#232940] via-[#181f2a] to-[#1a153a] border border-[#363b57] rounded-3xl shadow-2xl p-7 max-w-md w-full flex flex-col items-center z-10">
        <button
          className="absolute top-3 right-3 text-white/70 hover:text-yellow-400 text-2xl p-1 transition-colors rounded-full"
          onClick={onClose}
          aria-label="Close"
        >
          &times;
        </button>
        {/* Icône cadeau animée */}
        <div className="mb-3 mt-2">
          <span className="inline-block animate-bounce">
            <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
              <rect x="9" y="23" width="38" height="25" rx="5" fill="#FDE68A"/>
              <rect x="9" y="23" width="38" height="25" rx="5" fill="url(#g1)" opacity="0.5"/>
              <rect x="14" y="13" width="28" height="14" rx="4" fill="#3b42fa"/>
              <rect x="14" y="13" width="28" height="14" rx="4" fill="url(#g2)" opacity="0.8"/>
              <rect x="26" y="13" width="4" height="35" rx="2" fill="#facc15"/>
              <defs>
                <linearGradient id="g1" x1="9" y1="23" x2="47" y2="48" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#fde68a" />
                  <stop offset="1" stopColor="#facc15" />
                </linearGradient>
                <linearGradient id="g2" x1="14" y1="13" x2="42" y2="27" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#3b42fa" />
                  <stop offset="1" stopColor="#60a5fa" />
                </linearGradient>
              </defs>
            </svg>
          </span>
        </div>
        <div className="text-2xl md:text-3xl font-extrabold mb-2 text-yellow-400 drop-shadow-lg text-center">
          🎁 Earn <span className="text-white">$</span> for Referrals!
        </div>
        <div className="text-base md:text-lg font-semibold text-white mb-3 text-center">
          Invite your friends & get <span className="text-yellow-300">$0.20</span> for every signup.
        </div>
        <div className="w-full h-px bg-gradient-to-r from-transparent via-[#3b42fa]/30 to-transparent my-2"></div>
        <div className="text-gray-200 mb-2 text-center text-base">
          <span className="text-[#3b42fa] font-bold">How?</span> <br/>
          Share your personal link from your profile.<br />
          Earn cash, help your friends discover <span className="text-[#3b42fa] font-semibold">QLRFind</span>, and claim rewards on our Discord!
        </div>
        <div className="mt-2 w-full flex justify-center">
          <a
            href="/profile"
            className="bg-gradient-to-r from-[#6d7afd] to-[#343cf6] hover:from-[#343cf6] hover:to-[#6d7afd] focus:ring-2 focus:ring-[#3b42fa] focus:outline-none text-white font-bold px-6 py-2.5 rounded-xl text-base shadow-lg transition-all"
          >
            Get My Referral Link
          </a>
        </div>
        <div className="mt-5 w-full text-center">
          <span className="inline-block text-xs px-2 py-1 rounded-lg bg-[#232940] text-gray-400">
            Withdrawals from <span className="text-green-300 font-semibold">$5</span>. <br />
            <b>⚠️ Anti-fake system:</b> Only real users will be paid. Fake/abuse = ban from the program.
          </span>
        </div>
      </div>
    </div>
  );
}
