import { useEffect, useState } from "react"
import Semaforo from "../components/semaforo"
import Usuarios from "../components/usuarios"
import Repositorios from "../components/repositorios"
import { useLanguage } from "../context/LanguageContext"
import { translations } from "@/lib/translations"
import { useAuth } from "@/context/AuthContext"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { FolderPlus, Globe, MonitorSmartphone, Pencil, Trash2, XCircle } from "lucide-react"

type ProyectoPersonal = {
  id?: number
  nombre: string
  descripcion: string
  url: string
  software: string
  user_id?: number
}

const initialForm: ProyectoPersonal = {
  nombre: "",
  descripcion: "",
  url: "",
  software: "",
}

export default function Proyectos() {
  const { language } = useLanguage()
  const t = translations[language]
  const { isAuthenticated } = useAuth()

  const [form, setForm] = useState<ProyectoPersonal>(initialForm)
  const [proyectosCargados, setProyectosCargados] = useState<ProyectoPersonal[]>([])
  const [mensaje, setMensaje] = useState("")
  const [loading, setLoading] = useState(false)
  const [loadingList, setLoadingList] = useState(false)
  const [editando, setEditando] = useState<ProyectoPersonal | null>(null)

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const getToken = () => localStorage.getItem("token")

  const limpiarFormulario = () => {
    setForm(initialForm)
    setEditando(null)
  }

  const cancelarEdicion = () => {
    limpiarFormulario()
    setMensaje(
      language === "es"
        ? "Edición cancelada."
        : "Edit cancelled."
    )
  }

  const cargarProyectos = async () => {
    const token = getToken()

    if (!token) {
      setMensaje(
        language === "es"
          ? "No se encontró el token de sesión."
          : "Session token was not found."
      )
      return
    }

    try {
      setLoadingList(true)

      const response = await fetch("/api/proyectos", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.error ||
            (language === "es"
              ? "No se pudieron cargar los proyectos."
              : "Could not load projects.")
        )
      }

      setProyectosCargados(Array.isArray(data) ? data.filter(Boolean) : [])
    } catch (error) {
      setMensaje(
        error instanceof Error
          ? error.message
          : language === "es"
          ? "Error al cargar proyectos."
          : "Error loading projects."
      )
    } finally {
      setLoadingList(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      cargarProyectos()
    }
  }, [isAuthenticated])

  const handleEditar = (proyecto: ProyectoPersonal) => {
    setEditando(proyecto)
    setMensaje("")

    setForm({
      nombre: proyecto.nombre,
      descripcion: proyecto.descripcion,
      url: proyecto.url,
      software: proyecto.software,
    })
  }

  const handleEliminar = async (id?: number) => {
    if (!id) return

    const confirmado = window.confirm(
      language === "es"
        ? "¿Seguro que deseas eliminar este proyecto?"
        : "Are you sure you want to delete this project?"
    )

    if (!confirmado) return

    const token = getToken()

    if (!token) {
      setMensaje(
        language === "es"
          ? "No se encontró el token de sesión."
          : "Session token was not found."
      )
      return
    }

    try {
      const response = await fetch(`/api/proyectos/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.error ||
            (language === "es"
              ? "Error al eliminar el proyecto."
              : "Error deleting project.")
        )
      }

      if (editando?.id === id) {
        limpiarFormulario()
      }

      setMensaje(
        language === "es"
          ? "Proyecto eliminado correctamente."
          : "Project deleted successfully."
      )

      await cargarProyectos()
    } catch (error) {
      setMensaje(
        error instanceof Error
          ? error.message
          : language === "es"
          ? "Error al eliminar el proyecto."
          : "Error deleting project."
      )
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!form.nombre.trim() || !form.descripcion.trim() || !form.url.trim()) {
      setMensaje(
        language === "es"
          ? "Debes completar nombre, descripción y URL del proyecto."
          : "You must complete project name, description, and project URL."
      )
      return
    }

    try {
      new URL(form.url)
    } catch {
      setMensaje(
        language === "es"
          ? "La URL no es válida."
          : "The URL is invalid."
      )
      return
    }

    const token = getToken()

    if (!token) {
      setMensaje(
        language === "es"
          ? "No se encontró el token de sesión."
          : "Session token was not found."
      )
      return
    }

    try {
      setLoading(true)
      setMensaje("")

      const endpoint = editando
        ? `/api/proyectos/${editando.id}`
        : "/api/proyectos"

      const method = editando ? "PUT" : "POST"

      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nombre: form.nombre.trim(),
          descripcion: form.descripcion.trim(),
          url: form.url.trim(),
          software: form.software.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.error ||
            (language === "es"
              ? "No se pudo guardar el proyecto."
              : "Could not save project.")
        )
      }

      setMensaje(
        editando
          ? language === "es"
            ? "Proyecto actualizado correctamente."
            : "Project updated successfully."
          : language === "es"
          ? "Proyecto agregado correctamente."
          : "Project added successfully."
      )

      limpiarFormulario()
      await cargarProyectos()
    } catch (error) {
      setMensaje(
        error instanceof Error
          ? error.message
          : language === "es"
          ? "Error al guardar el proyecto."
          : "Error saving project."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="max-w-7xl mx-auto px-6 py-24 bg-gray-50 dark:bg-gray-950 transition-colors min-h-screen">
      <div className="mb-10 text-center">
        <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100 mb-4">
          Portfolio Projects
        </Badge>

        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
          {t.projectsTitle}
        </h2>

        <p className="text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
          {t.projectsDescription}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr] mb-14">
        <Card className="border-0 shadow-sm bg-white dark:bg-gray-900 transition-colors">
          <CardContent className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 text-purple-700">
                <FolderPlus size={20} />
              </div>

              <div>
                <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {editando
                    ? language === "es"
                      ? "Editar proyecto"
                      : "Edit project"
                    : language === "es"
                    ? "Agregar proyecto propio"
                    : "Add personal project"}
                </h3>

                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {editando
                    ? language === "es"
                      ? "Modifica los datos del proyecto seleccionado."
                      : "Update the selected project details."
                    : language === "es"
                    ? "Registra proyectos con dominio para mostrarlos dentro de tu portafolio."
                    : "Register projects with a domain to display them inside your portfolio."}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {language === "es" ? "Nombre del proyecto" : "Project name"}
                  </label>
                  <Input
                    name="nombre"
                    value={form.nombre}
                    onChange={handleChange}
                    placeholder={
                      language === "es"
                        ? "Ej. Portal Corporativo"
                        : "Ex. Corporate Portal"
                    }
                    className="dark:bg-gray-950 dark:border-gray-700 dark:text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {language === "es"
                      ? "Software utilizado (opcional)"
                      : "Software used (optional)"}
                  </label>

                  <div className="relative">
                    <MonitorSmartphone
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <Input
                      name="software"
                      value={form.software}
                      onChange={handleChange}
                      placeholder={
                        language === "es"
                          ? "Ej. React, WordPress, Flutter"
                          : "Ex. React, WordPress, Flutter"
                      }
                      className="pl-10 dark:bg-gray-950 dark:border-gray-700 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {language === "es" ? "Descripción breve" : "Short description"}
                </label>
                <Textarea
                  name="descripcion"
                  value={form.descripcion}
                  onChange={handleChange}
                  placeholder={
                    language === "es"
                      ? "Describe brevemente el objetivo o funcionalidad principal del proyecto."
                      : "Briefly describe the goal or main functionality of the project."
                  }
                  className="min-h-[120px] dark:bg-gray-950 dark:border-gray-700 dark:text-white"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {language === "es" ? "URL del proyecto" : "Project URL"}
                </label>

                <div className="relative">
                  <Globe
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <Input
                    name="url"
                    value={form.url}
                    onChange={handleChange}
                    placeholder="https://tuproyecto.com"
                    className="pl-10 dark:bg-gray-950 dark:border-gray-700 dark:text-white"
                  />
                </div>
              </div>

              {mensaje && (
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {mensaje}
                </p>
              )}

              <div className="flex flex-wrap justify-end gap-3">
                {editando && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={cancelarEdicion}
                    className="dark:bg-gray-950 dark:text-white dark:border-gray-700"
                  >
                    <XCircle size={16} className="mr-2" />
                    {language === "es" ? "Cancelar edición" : "Cancel edit"}
                  </Button>
                )}

                <Button
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                  disabled={loading}
                >
                  {loading
                    ? language === "es"
                      ? "Guardando..."
                      : "Saving..."
                    : editando
                    ? language === "es"
                      ? "Actualizar proyecto"
                      : "Update project"
                    : language === "es"
                    ? "Guardar proyecto"
                    : "Save project"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {isAuthenticated && (
        <div className="mb-14">
          <div className="mb-6">
            <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">
              {language === "es" ? "Proyectos cargados" : "Uploaded projects"}
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              {language === "es"
                ? "Solo los usuarios con sesión iniciada pueden visualizar esta lista."
                : "Only signed-in users can view this list."}
            </p>
          </div>

          {loadingList ? (
            <Card className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 transition-colors">
              <CardContent className="p-8 text-center text-gray-600 dark:text-gray-300">
                {language === "es" ? "Cargando proyectos..." : "Loading projects..."}
              </CardContent>
            </Card>
          ) : proyectosCargados.length === 0 ? (
            <Card className="border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 transition-colors">
              <CardContent className="p-8 text-center text-gray-600 dark:text-gray-300">
                {language === "es"
                  ? "Aún no has cargado proyectos personalizados."
                  : "You have not uploaded custom projects yet."}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-8">
              {proyectosCargados
                .filter(
                  (proyecto): proyecto is ProyectoPersonal =>
                    Boolean(proyecto && proyecto.nombre)
                )
                .map((proyecto, index) => (
                  <Card
                    key={`${proyecto.id ?? proyecto.nombre}-${index}`}
                    className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm transition-colors"
                  >
                    <CardContent className="p-8">
                      <div className="flex flex-col gap-4 mb-6">
                        <div className="flex flex-wrap items-center gap-3">
                          <h4 className="text-xl font-bold text-gray-900 dark:text-white">
                            {proyecto.nombre}
                          </h4>

                          {proyecto.software?.trim() && (
                            <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
                              {proyecto.software}
                            </Badge>
                          )}
                        </div>

                        <p className="text-gray-600 dark:text-gray-300">
                          {proyecto.descripcion}
                        </p>

                        <a
                          href={proyecto.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-purple-600 dark:text-purple-400 hover:underline break-all"
                        >
                          {proyecto.url}
                        </a>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditar(proyecto)}
                          className="dark:bg-gray-950 dark:text-white dark:border-gray-700"
                        >
                          <Pencil size={16} className="mr-2" />
                          {language === "es" ? "Editar" : "Edit"}
                        </Button>

                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleEliminar(proyecto.id)}
                        >
                          <Trash2 size={16} className="mr-2" />
                          {language === "es" ? "Eliminar" : "Delete"}
                        </Button>
                      </div>

                      <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-950 h-[420px]">
                        <iframe
                          src={proyecto.url}
                          title={proyecto.nombre}
                          className="w-full h-full"
                        />
                      </div>

                      <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                        {language === "es"
                          ? "Nota: algunos dominios bloquean la visualización embebida y podrían no mostrarse dentro del iframe."
                          : "Note: some domains block embedded display and may not appear inside the iframe."}
                      </p>
                    </CardContent>
                  </Card>
                ))}
            </div>
          )}
        </div>
      )}

      {!isAuthenticated && (
        <Card className="mb-14 border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 transition-colors">
          <CardContent className="p-8 text-center">
            <p className="text-gray-600 dark:text-gray-300">
              {language === "es"
                ? "Inicia sesión para visualizar el listado de proyectos cargados."
                : "Sign in to view the list of uploaded projects."}
            </p>
          </CardContent>
        </Card>
      )}

      <div className="space-y-12">
        <Semaforo />
        <Usuarios />
        <Repositorios />
      </div>
    </section>
  )
}