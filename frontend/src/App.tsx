import { Routes, Route } from "react-router-dom"
import { Toaster } from "sonner"
import { Button } from "@/components/ui/button"


import Header from "./components/header"
import AboutMe from "./components/aboutme"
import Hobbies from "./components/hobbies"
import ContactForm from "./components/contactform"
import Footer from "./components/footer"
import Proyectos from "./pages/proyectos"
import Contacto from "./pages/contacto"
import Login from "./pages/login"
import Registro from "./pages/registro"
import Dashboard from "./pages/dashboard"
import ProtectedRoute from "./components/ProtectedRoute"
import { useLanguage } from "@/context/LanguageContext"
import { translations } from "@/lib/translations"


export default function App() {

  const { language } = useLanguage()
  const t = translations[language]

  return (
    <>
      <Header />

      <main className="main-content bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors">
        <Routes>
          <Route path="/login" 
            element={
            <Login />
            } 
          />
          <Route path="/registro" 
            element={
            <Registro />
            } 
          />
          <Route path="/dashboard" 
            element={
              <ProtectedRoute>
              <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/"
            element={
              <>
                <section className="pt-28 pb-20 px-6 text-center bg-gray-50 dark:bg-gray-950 transition-colors">
                  <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                    {t.heroTitle}
                  </h1>

                <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-6">
                   {t.heroSubtitle}
                   </p>

                  <div className="flex justify-center gap-4">
                    <Button className="bg-purple-600 hover:bg-purple-700 text-white">
                      {t.heroProjectsButton}
                    </Button>

                    <Button variant="outline" className="dark:bg-gray-900 dark:text-white dark:border-gray-700">
                      {t.heroContactButton}
                    </Button>
                  </div>
                </section>

                <AboutMe />
                <Hobbies />
                <ContactForm />
              </>
            }
          />

          <Route path="/proyectos" element={<Proyectos />} />
          <Route path="/contacto" element={<Contacto />} />
        </Routes>
      </main>

      <Footer />
      <Toaster />
    </>
  )
}