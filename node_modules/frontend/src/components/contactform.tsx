import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Mail } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { translations } from "@/lib/translations"

export default function ContactForm() {
  const [email, setEmail] = useState("")
  const [mensaje, setMensaje] = useState("")
  const [loading, setLoading] = useState(false)

  const { language } = useLanguage()
  const t = translations[language]

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const correoLimpio = email.trim()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!correoLimpio) {
      setMensaje(t.newsletterRequired)
      return
    }

    if (!emailRegex.test(correoLimpio)) {
      setMensaje(t.newsletterInvalid)
      return
    }

    try {
      setLoading(true)

      const response = await fetch("http://localhost:4321/api/boletin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          correo: correoLimpio,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (data.error === "required_email") {
          throw new Error(t.newsletterRequired)
        }

        if (data.error === "invalid_email") {
          throw new Error(t.newsletterInvalid)
        }

        if (data.error === "duplicate") {
          throw new Error(t.newsletterDuplicate)
        }

        throw new Error(t.newsletterError)
      }

      setMensaje(t.newsletterSuccess)
      setEmail("")
    } catch (error) {
      setMensaje(error instanceof Error ? error.message : t.newsletterError)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="max-w-7xl mx-auto px-6 py-16">
      <Card className="border-0 shadow-sm bg-white dark:bg-gray-900 transition-colors">
        <CardContent className="p-8 md:p-10">
          <div className="max-w-3xl mx-auto text-center">
            <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100 mb-4">
              Newsletter
            </Badge>

            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
              {t.contactTitle}
            </h3>

            <p className="text-gray-600 dark:text-gray-300 mb-8">
              Recibe novedades, proyectos y actualizaciones profesionales.
            </p>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col sm:flex-row gap-4 items-center"
            >
              <div className="relative w-full">
                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <Input
                  type="email"
                  id="email-input"
                  placeholder={t.contactPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-11"
                />
              </div>

              <Button
                type="submit"
                className="w-full sm:w-auto bg-purple-600 hover:bg-purple-700 text-white"
                disabled={loading}
              >
                {loading ? t.newsletterSending : t.contactButton}
              </Button>
            </form>

            {mensaje && (
              <p className="mt-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                {mensaje}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </section>
  )
}