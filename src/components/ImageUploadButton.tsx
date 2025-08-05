"use client"

import { useRef, useState } from "react"
import { FaRegImages } from "react-icons/fa"
import { useRouter } from "next/navigation"

const API_URL = process.env.NEXT_PUBLIC_API_URL || ""

export default function ImageUploadButton({
  uploadApiUrl = `${API_URL}/api/upload-image`,
  searchApiUrl = `${API_URL}/api/search-taobao-image`,
  className = "",
  onFileSelected, // <-- ici
}: {
  uploadApiUrl?: string
  searchApiUrl?: string
  className?: string
  onFileSelected?: (file: File) => void // <-- ici
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleButtonClick = () => inputRef.current?.click()

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (onFileSelected) onFileSelected(file) // <-- appelle la prop si passée
      const formData = new FormData()
      formData.append("image", file)
      setLoading(true)
      try {
        const resp = await fetch(uploadApiUrl, {
          method: "POST",
          body: formData,
          credentials: "include",
        })
        if (!resp.ok) throw new Error("upload_failed")
        const data = await resp.json()
        if (data?.url) {
          // Pour démo : image publique forcée
          const absImageUrl = "https://static.nike.com/a/images/c_limit,w_592,f_auto/t_product_v1/r9vpy329zzpugecwjt2x/NIKE+AIR+MAX+PLUS+%28PS%29.png"
          const apiResp = await fetch(`${searchApiUrl}?image_url=${encodeURIComponent(absImageUrl)}`, {
            credentials: "include",
          })
          const apiData = await apiResp.json()
          router.push(`/image-search?imageUrl=${encodeURIComponent(absImageUrl)}`)
        } else {
          alert("Image upload failed")
        }
      } catch {
        alert("Upload error")
      }
      setLoading(false)
    }
    if (e.target) e.target.value = ""
  }

  return (
    <>
      <input
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp"
        ref={inputRef}
        className="hidden"
        onChange={handleFileChange}
      />
      <button
        type="button"
        className={`px-4 py-3 bg-[#22283a] hover:bg-[#343cf6]/20 rounded-xl flex items-center text-[#4c52fa] hover:text-white focus:ring-2 focus:ring-[#4453ff] transition-all duration-200 shadow ${className}`}
        onClick={handleButtonClick}
        disabled={loading}
      >
        <FaRegImages className="text-xl" />
      </button>
    </>
  )
}
