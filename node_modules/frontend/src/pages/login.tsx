import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Mail, Lock } from "lucide-react"
import { translations } from "@/lib/translations"
import { useLanguage } from "@/context/LanguageContext"
import { useAuth } from "@/context/AuthContext"

export default function Login() {
  const navigate = useNavigate()
  const { language } = useLanguage()
  const t = translations[language]
  const { login } = useAuth()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [mensaje, setMensaje] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault()

  if (!email.trim() || !password.trim()) {
    setMensaje(t.loginRequired)
    return
  }

  try {
    setLoading(true)
    setMensaje("")

    const response = await fetch("/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || t.loginError)
    }

    if (!data.user) {
      throw new Error(
        language === "es"
          ? "No se recibió la información del usuario."
          : "User information was not received."
      )
    }

    login(data.token, data.user)
    navigate("/dashboard")
  } catch (error) {
    setMensaje(
      error instanceof Error ? error.message : t.loginError
    )
  } finally {
    setLoading(false)
  }
}

  return (
    <section className="max-w-7xl mx-auto px-6 py-24">
      <div className="max-w-md mx-auto">
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100 mb-4">
                {t.loginBadge}
              </Badge>

              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {t.loginTitle}
              </h1>

              <p className="text-gray-600">
                {t.loginSubtitle}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <Input
                  type="email"
                  placeholder={t.loginEmailPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-11"
                />
              </div>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <Input
                  type="password"
                  placeholder={t.loginPasswordPlaceholder}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 h-11"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                disabled={loading}
              >
                {loading ? t.loginLoading : t.loginButton}
              </Button>
            </form>

            {mensaje && (
              <p className="mt-4 text-sm text-center text-gray-700">
                {mensaje}
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  )
}