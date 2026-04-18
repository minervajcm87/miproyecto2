import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { translations } from "@/lib/translations"
import { useLanguage } from "@/context/LanguageContext"

type PerfilResponse = {
  mensaje: string
  usuario: {
    id: number
    nombre: string
    email: string
    iat: number
    exp: number
  }
}

export default function Dashboard() {
  const [perfil, setPerfil] = useState<PerfilResponse | null>(null)
  const [mensaje, setMensaje] = useState("")
  const { language } = useLanguage()
  const t = translations[language]

  useEffect(() => {
    const cargarPerfil = async () => {
      const token = localStorage.getItem("token")

      if (!token) {
        setMensaje(t.dashboardNoSession)
        return
      }

      try {
        const response = await fetch("http://localhost:4321/api/perfil", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || t.dashboardProfileError)
        }

        setPerfil(data)
      } catch (error) {
        setMensaje(
          error instanceof Error ? error.message : t.dashboardProfileError
        )
      }
    }

    cargarPerfil()
  }, [t])

  return (
    <section className="max-w-7xl mx-auto px-6 py-24">
      <div className="max-w-3xl mx-auto">
        <Card className="border-0 shadow-sm bg-white dark:bg-gray-900 transition-colors">
          <CardContent className="p-8">
            <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100 mb-4">
              {t.dashboardBadge}
            </Badge>

            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
              {t.dashboardTitle}
            </h1>

            {mensaje && <p className="dark:text-gray-300">{mensaje}</p>}

            {perfil && (
              <div className="space-y-3 text-gray-700 dark:text-gray-300">
                <p>
                  <strong>{t.dashboardMessage}:</strong>{" "}
                  {perfil.mensaje === "authorized_access"
                    ? t.dashboardAuthorized
                    : perfil.mensaje}
                </p>
                <p><strong>{t.dashboardId}:</strong> {perfil.usuario.id}</p>
                <p><strong>{t.dashboardName}:</strong> {perfil.usuario.nombre}</p>
                <p><strong>{t.dashboardEmail}:</strong> {perfil.usuario.email}</p>
              </div>
            )}

            <div className="mt-6">
              <button
                onClick={() => {
                  localStorage.removeItem("token")
                  localStorage.removeItem("userEmail")
                  window.location.href = "/login"
                }}
                className="text-sm text-red-600 hover:underline"
              >
                {t.logout}
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}