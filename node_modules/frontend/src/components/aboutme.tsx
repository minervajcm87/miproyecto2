import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/context/LanguageContext"
import { translations } from "@/lib/translations"

export default function AboutMe() {
  const { language } = useLanguage()
  const t = translations[language]

  return (
    <section className="max-w-7xl mx-auto px-6 py-16">
      <Card className="border-0 shadow-sm bg-white dark:bg-gray-900 transition-colors">
        <CardContent className="p-8 md:p-10">
          <div className="grid gap-10 md:grid-cols-[1.6fr_0.8fr] items-center">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100">
                  Professional Profile
                </Badge>
              </div>

              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                {t.aboutTitle}
              </h2>

              <div className="space-y-4 text-gray-700 dark:text-gray-300 leading-8">
                <p>{t.aboutText1}</p>
                <p>{t.aboutText2}</p>
                <p>{t.aboutText3}</p>
              </div>
            </div>

            <div className="flex justify-center md:justify-end">
              <div className="flex flex-col items-center gap-4">
                <Avatar className="h-36 w-36 ring-4 ring-purple-100 shadow-md">
                  <AvatarImage
                    src="https://picsum.photos/300/300"
                    alt="Foto de perfil"
                  />
                  <AvatarFallback>MC</AvatarFallback>
                </Avatar>

                <div className="text-center">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Minerva Ceballos
                  </h3>
                  <p className="text-sm text-gray-500">
                    Software Engineer
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  )
}