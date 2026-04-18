import { createContext, useContext, useEffect, useMemo, useState } from "react"

type AuthUser = {
  id: number
  nombre: string
  email: string
}

type AuthContextType = {
  token: string | null
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (token: string, user: AuthUser) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const validateToken = async () => {
      const savedToken = localStorage.getItem("token")
      const savedUser = localStorage.getItem("user")

      if (!savedToken) {
        setIsLoading(false)
        return
      }

      try {
        const response = await fetch("/api/perfil", {
          headers: {
            Authorization: `Bearer ${savedToken}`,
          },
        })

        if (!response.ok) {
          throw new Error("Token inválido")
        }

        setToken(savedToken)

        if (savedUser) {
          setUser(JSON.parse(savedUser))
        }
      } catch {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        localStorage.removeItem("userEmail")
        setToken(null)
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    validateToken()
  }, [])

  const login = (newToken: string, newUser: AuthUser) => {
    localStorage.setItem("token", newToken)
    localStorage.setItem("user", JSON.stringify(newUser))
    localStorage.setItem("userEmail", newUser.email)

    setToken(newToken)
    setUser(newUser)
  }

  const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    localStorage.removeItem("userEmail")
    setToken(null)
    setUser(null)
  }

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: !!token,
      isLoading,
      login,
      logout,
    }),
    [token, user, isLoading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider")
  }

  return context
}