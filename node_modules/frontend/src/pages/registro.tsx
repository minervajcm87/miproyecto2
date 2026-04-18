import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Mail, Lock, User } from "lucide-react"

export default function Registro() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    password: "",
  })
  const [mensaje, setMensaje] = useState("")
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!formData.nombre.trim() || !formData.email.trim() || !formData.password.trim()) {
      setMensaje("Todos los campos son obligatorios")
      return
    }

    try {
      setLoading(true)
      setMensaje("")

      const response = await fetch("http://localhost:4321/api/registro", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "No se pudo registrar el usuario")
      }

      setMensaje("Usuario registrado exitosamente")
      setTimeout(() => navigate("/login"), 1200)
    } catch (error) {
      setMensaje(
        error instanceof Error ? error.message : "Error al registrar usuario"
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="max-w-7xl mx-auto px-6 py-24">
      <div className="max-w-md mx-auto">
        <Card className="border-0 shadow-sm bg-white dark:bg-gray-900 transition-colors">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100 mb-4">
                Nuevo usuario
              </Badge>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Registro
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                Crea tu cuenta para acceder al panel
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="relative">
                <User
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <Input
                  type="text"
                  name="nombre"
                  placeholder="Nombre completo"
                  value={formData.nombre}
                  onChange={handleChange}
                  className="pl-10 h-11"
                />
              </div>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <Input
                  type="email"
                  name="email"
                  placeholder="Correo electrónico"
                  value={formData.email}
                  onChange={handleChange}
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
                  name="password"
                  placeholder="Contraseña"
                  value={formData.password}
                  onChange={handleChange}
                  className="pl-10 h-11"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                disabled={loading}
              >
                {loading ? "Registrando..." : "Crear cuenta"}
              </Button>
            </form>

            {mensaje && (
              <p className="mt-4 text-sm text-center dark:text-gray-300">
                {mensaje}
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  )
}