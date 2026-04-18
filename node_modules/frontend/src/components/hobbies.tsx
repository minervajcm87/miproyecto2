import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/context/LanguageContext"
import { translations } from "@/lib/translations"
import { BookOpen, Dumbbell, Footprints, Music4, Palette, Trophy } from "lucide-react"

export default function Hobbies() {
  const { language } = useLanguage()
  const t = translations[language]

  const hobbies = [
    { label: t.hobbieDance, icon: Music4 },
    { label: t.hobbieHiking, icon: Footprints },
    { label: t.hobbieFunctional, icon: Dumbbell },
    { label: t.hobbieDrawPaint, icon: Palette },
    { label: t.hobbieSport, icon: Trophy },
    { label: t.hobbieRead, icon: BookOpen },
  ]

  return (
    <section className="max-w-7xl mx-auto px-6 py-4">
      <div className="mb-8">
        <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100 mb-3">
          Interests
        </Badge>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
          {t.hobbiesTitle}
        </h2>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {hobbies.map((hobbie, index) => {
          const Icon = hobbie.icon

          return (
            <Card
              key={index}
              className="border border-gray-200 bg-white shadow-sm hover:shadow-md transition-all"
            >
              <CardContent className="p-6 flex flex-col items-center justify-center text-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-purple-700">
                  <Icon size={22} />
                </div>
                <p className="font-medium text-gray-800 dark:text-gray-200">{hobbie.label}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </section>
  )
}