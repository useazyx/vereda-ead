import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { api, ApiError } from "../lib/api"
import type { User } from "../types"

const AuthContext = createContext<{
  user: User | null
  loading: boolean
  error: string
  setUser: (user: User | null) => void
  logout: () => Promise<void>
  refresh: () => Promise<void>
} | null>(null)
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const refresh = async () => {
    setError("")
    setLoading(true)
    try {
      setUser(await api<User>("/me"))
    } catch (err) {
      if (!(err instanceof ApiError && err.status === 401)) setError((err as Error).message)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    void refresh()
  }, [])
  const logout = async () => {
    await api("/auth/logout", { method: "POST" })
    setUser(null)
  }
  return (
    <AuthContext.Provider value={{ user, loading, error, setUser, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}
export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error("Contexto de acesso indisponível")
  return value
}
