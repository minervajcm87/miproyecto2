import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { translations } from "@/lib/translations";

export default function Contacto() {
  const { language } = useLanguage();
  const t = translations[language];

  const [formData, setFormData] = useState({
    nombre: "",
    correo: "",
    comentario: "",
  });

  const [mensajeEnviado, setMensajeEnviado] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  if (!formData.nombre || !formData.correo || !formData.comentario) {
    setMensajeEnviado("Todos los campos son obligatorios");
    return;
  }

  if (!formData.correo.includes("@")) {
    setMensajeEnviado("Correo inválido");
    return;
  }

  try {
    setLoading(true);

    const response = await fetch("http://localhost:4321/api/contacto", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        nombre: formData.nombre,
        correo: formData.correo,
        comentario: formData.comentario,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "No se pudo enviar el formulario");
    }

    setMensajeEnviado(data.mensaje);

    setFormData({
      nombre: "",
      correo: "",
      comentario: "",
    });
  } catch (error) {
    setMensajeEnviado(
      error instanceof Error ? error.message : "Error al enviar el formulario"
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <section className="contact-page">
      <h2>{language === "es" ? "Contáctanos" : "Contact Us"}</h2>

      <form className="contact-form-page" onSubmit={handleSubmit}>
        <input
          type="text"
          name="nombre"
          value={formData.nombre}
          onChange={handleChange}
          placeholder={language === "es" ? "Ingresa tu nombre" : "Enter your name"}
          required
        />

        <input
          type="email"
          name="correo"
          value={formData.correo}
          onChange={handleChange}
          placeholder={
            language === "es"
              ? "Ingresa tu correo electrónico"
              : "Enter your email address"
          }
          required
        />

        <textarea
          name="comentario"
          value={formData.comentario}
          onChange={handleChange}
          placeholder={language === "es" ? "Escribe tu comentario" : "Write your comment"}
          required
        />

        <small className="contact-note">
          {language === "es"
            ? "Agregue su número de teléfono para que nos permita ser contactado."
            : "Please add your phone number so we can contact you."}
        </small>

        <button type="submit" disabled={loading}>
            {loading
                ? language === "es"
                ? "Enviando..."
                : "Sending..."
                : language === "es"
            ? "Enviar"
                : "Send"}
        </button>
      </form>

      {mensajeEnviado && <p className="contact-success">{mensajeEnviado}</p>}
    </section>
  );
}