export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-10 mt-16">
      <div className="max-w-7xl mx-auto px-6 text-center">

        <h2 className="text-lg font-semibold text-white mb-2">
          Minerva Ceballos
        </h2>

        <p className="text-sm mb-4">
          Software Engineer | Desarrollo Web & Backend
        </p>

        <div className="flex justify-center gap-6 text-sm mb-6">
          <a href="#" className="hover:text-purple-400">GitHub</a>
          <a href="#" className="hover:text-purple-400">LinkedIn</a>
          <a href="#" className="hover:text-purple-400">Contacto</a>
        </div>

        <p className="text-xs text-gray-500">
          © {new Date().getFullYear()} Minerva Ceballos. Todos los derechos reservados.
        </p>

      </div>
    </footer>
  )
}