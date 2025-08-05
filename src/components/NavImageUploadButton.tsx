"use client"

import { useRef } from "react"
import { FaRegImages } from "react-icons/fa"

type Props = {
  onFileSelected?: (file: File) => void
  className?: string
}

export default function NavImageUploadButton({ onFileSelected, className = "" }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleButtonClick = () => inputRef.current?.click()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && onFileSelected) {
      onFileSelected(file)
    }
    // Reset input for same file upload again
    e.target.value = ""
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
        className={`px-2.5 py-3 rounded-xl flex items-center text-[#4c52fa] hover:text-white focus:ring-[#4453ff] transition-all duration-200 shadow ${className}`}
        title="Upload image"
        onClick={handleButtonClick}
      >
        <FaRegImages className="text-xl" />
      </button>
    </>
  )
}
