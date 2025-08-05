"use client"

import React, { createContext, useState, useEffect } from "react"

export type User = {
  id: string
  username: string
  email?: string
  avatar?: string
  created_at?: string
}

type AuthContextType = {
  user: User | null
  setUser: (u: User | null) => void
  logout: () => Promise<void>
  refresh: () => Promise<void>
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  setUser: () => {},
  logout: async () => {},
  refresh: async () => {},
})

const API_BASE = process.env.NEXT_PUBLIC_API_URL // Next.js ! PAS import.meta.env

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null)

  const fetchStatus = async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/status`, {
        credentials: "include",
      })
      if (!res.ok) throw new Error("Auth check failed")
      const data = await res.json()

      if (data && data.user) {
        setUser({
          id: data.user.id,
          username: data.user.username,
          email: data.user.email,
          avatar: data.user.avatar,
          created_at: data.user.created_at,
        })
      } else {
        setUser(null)
      }
    } catch (err) {
      setUser(null)
    }
  }

  useEffect(() => {
    fetchStatus()
  }, [])

  const logout = async () => {
    try {
      await fetch(`${API_BASE}/auth/logout`, {
        method: "POST",
        credentials: "include",
      })
    } catch {}
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, setUser, logout, refresh: fetchStatus }}>
      {children}
    </AuthContext.Provider>
  )
}
