"use client"

import React, { createContext, useState, useEffect, useCallback } from "react"
import { FaEuroSign, FaDollarSign, FaPoundSign, FaYenSign } from "react-icons/fa"

// Liste des devises
export const currencies = {
  EUR: { label: "Euro", icon: <FaEuroSign />, symbol: "€", rate: 0.13 },
  USD: { label: "US Dollar", icon: <FaDollarSign />, symbol: "$", rate: 0.14 },
  GBP: { label: "British Pound", icon: <FaPoundSign />, symbol: "£", rate: 0.11 },
  CNY: { label: "Yuan Renminbi", icon: <FaYenSign />, symbol: "¥", rate: 1 },
}

const defaultCurrency = "CNY"

type CurrencyContextType = {
  currency: keyof typeof currencies
  setCurrency: (cur: keyof typeof currencies) => void
  convert: (priceInCNY: number | string) => string
  symbol: string
}

export const CurrencyContext = createContext<CurrencyContextType>({
  currency: defaultCurrency,
  setCurrency: () => {},
  convert: (val) => val.toString(),
  symbol: currencies[defaultCurrency].symbol,
})

// Provider pour App Router/Next.js
export const CurrencyProvider = ({ children }: { children: React.ReactNode }) => {
  const [currency, setCurrency] = useState<keyof typeof currencies>(defaultCurrency)

  // Initialiser le state après le mount (localStorage safe, Next.js friendly)
  useEffect(() => {
    const stored = typeof window !== "undefined" && localStorage.getItem("currency")
    if (stored && currencies[stored as keyof typeof currencies]) {
      setCurrency(stored as keyof typeof currencies)
    }
  }, [])

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("currency", currency)
    }
  }, [currency])

  const convert = useCallback((priceInCNY: number | string) => {
    const rate = currencies[currency]?.rate || 1
    const value = Number(priceInCNY) * rate
    return value.toFixed(2)
  }, [currency])

  const symbol = currencies[currency]?.symbol || currencies[defaultCurrency].symbol

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, convert, symbol }}>
      {children}
    </CurrencyContext.Provider>
  )
}
