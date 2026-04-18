import { Link, useNavigate } from "react-router-dom"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { Button } from "@/components/ui/button"
import { Moon, Sun, Globe } from "lucide-react"
import LanguageDialog from "./LanguageDialog"
import { useLanguage } from "@/context/LanguageContext"
import { translations } from "@/lib/translations"

export default function Header() {
  const [darkMode, setDarkMode] = useState(false)
  const [languageDialogOpen, setLanguageDialogOpen] = useState(false)
  const navigate = useNavigate()
  const { language } = useLanguage()
  const t = translations[language]
  const { isAuthenticated, logout } = useAuth()
  const userEmail = localStorage.getItem("userEmail")

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme")
    const isDark = savedTheme === "dark"
    setDarkMode(isDark)
    document.documentElement.classList.toggle("dark", isDark)
  }, [])

  const toggleTheme = () => {
    const nextDarkMode = !darkMode
    setDarkMode(nextDarkMode)
    localStorage.setItem("theme", nextDarkMode ? "dark" : "light")
    document.documentElement.classList.toggle("dark", nextDarkMode)
  }

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-lg font-bold text-gray-900 dark:text-white">
            Minerva Ceballos
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            Software Engineer
          </span>
        </div>

        <nav className="flex items-center gap-6 text-sm">
          <Link to="/" className="text-gray-800 dark:text-gray-100 hover:text-purple-600 dark:hover:text-purple-400">
            {t.navInicio}
          </Link>
          <Link to="/proyectos" className="text-gray-800 dark:text-gray-100 hover:text-purple-600 dark:hover:text-purple-400">
            {t.navProyectos}
          </Link>
          <Link to="/contacto" className="text-gray-800 dark:text-gray-100 hover:text-purple-600 dark:hover:text-purple-400">
            {t.navContacto}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {isAuthenticated && (
            <span className="text-sm text-gray-600 dark:text-gray-300 mr-2">
              {userEmail}
            </span>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLanguageDialogOpen(true)}
            className="text-gray-800 dark:text-gray-100"
          >
            <Globe size={18} />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="text-gray-800 dark:text-gray-100"
          >
            {darkMode ? <Moon size={18} /> : <Sun size={18} />}
          </Button>

          {!isAuthenticated ? (
            <>
              <Button asChild variant="outline">
                <Link to="/login">{t.loginButton}</Link>
              </Button>

              <Button asChild className="bg-purple-600 hover:bg-purple-700 text-white">
                <Link to="/registro">{t.registerButton}</Link>
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="outline">
                <Link to="/dashboard">{t.dashboardButton}</Link>
              </Button>

              <Button
                variant="ghost"
                onClick={handleLogout}
                className="text-gray-700 dark:text-gray-200 hover:text-red-600"
              >
                {t.logout}
              </Button>
            </>
          )}
        </div>
      </div>

      <LanguageDialog
        open={languageDialogOpen}
        onClose={() => setLanguageDialogOpen(false)}
      />
    </header>
  )
}